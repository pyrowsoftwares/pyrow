// Supabase Edge Function: social-post
// Pure Deno native implementation (Zero external dependency boots)

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};

const SUPABASE_URL = Deno.env.get("SUPABASE_URL") || "";
const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
const CLOUDFLARE_ACCOUNT_ID = Deno.env.get("CLOUDFLARE_ACCOUNT_ID") || "";
const CLOUDFLARE_API_TOKEN = Deno.env.get("CLOUDFLARE_API_TOKEN") || "";
const BUFFER_TOKEN = Deno.env.get("BUFFER_ACCESS_TOKEN") || "";
const BUFFER_LINKEDIN_ID = Deno.env.get("BUFFER_LINKEDIN_CHANNEL_ID") || "";
const BUFFER_INSTAGRAM_ID = Deno.env.get("BUFFER_INSTAGRAM_CHANNEL_ID") || "";
const BUFFER_POST_MODE = Deno.env.get("BUFFER_POST_MODE") || "shareNow";

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const url = new URL(req.url);
    let body: any = {};
    if (req.method === "POST") {
      try {
        body = await req.json();
      } catch (_) { }
    }

    const action = body.action || url.searchParams.get("action") || "status";

    // ── 1. ACTION: status ─────────────────────────────────────────────
    if (action === "status") {
      const res = await fetch(
        `${SUPABASE_URL}/rest/v1/social_content_calendar?select=id,day_number,status,headline_main`,
        {
          headers: {
            apikey: SERVICE_KEY,
            Authorization: `Bearer ${SERVICE_KEY}`,
          },
        }
      );
      const allRows: any[] = await res.json();
      const total = allRows.length;
      const completed = allRows.filter((r) => r.status === "completed").length;
      const pending = allRows.filter((r) => r.status === "pending").length;
      const nextPending = allRows
        .filter((r) => r.status === "pending")
        .sort((a, b) => a.day_number - b.day_number)[0];

      return new Response(
        JSON.stringify({
          success: true,
          total,
          completed,
          pending,
          next_day: nextPending ? nextPending.day_number : null,
          next_headline: nextPending ? nextPending.headline_main : null,
        }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // ── 2. ACTION: reset-day ─────────────────────────────────────────
    if (action === "reset-day") {
      const dayNum = body.day_number || url.searchParams.get("day_number");
      const id = body.id || url.searchParams.get("id");
      const clearImage = body.clear_image === true || url.searchParams.get("clear_image") === "true";

      const filter = id ? `id=eq.${id}` : `day_number=eq.${dayNum}`;
      const resetPatch: Record<string, any> = {
        status: "pending",
        published_at: null,
        buffer_linkedin_id: null,
        buffer_instagram_id: null,
        updated_at: new Date().toISOString(),
      };
      if (clearImage) {
        resetPatch.image_url = null;
      }

      await fetch(`${SUPABASE_URL}/rest/v1/social_content_calendar?${filter}`, {
        method: "PATCH",
        headers: {
          apikey: SERVICE_KEY,
          Authorization: `Bearer ${SERVICE_KEY}`,
          "Content-Type": "application/json",
          Prefer: "return=minimal",
        },
        body: JSON.stringify(resetPatch),
      });

      return new Response(
        JSON.stringify({ success: true, message: `Day ${dayNum || id} reset to pending for reposting.` }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // ── 2.5 ACTION: trigger-manual (instant publish from Manual Post Queue) ──
    if (action === "trigger-manual") {
      const id = body.id || url.searchParams.get("id");
      if (!id) {
        return new Response(JSON.stringify({ success: false, error: "Missing manual post id" }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const mRes = await fetch(`${SUPABASE_URL}/rest/v1/manual_social_posts?id=eq.${id}&limit=1`, {
        headers: {
          apikey: SERVICE_KEY,
          Authorization: `Bearer ${SERVICE_KEY}`,
        },
      });
      const rows: any[] = await mRes.json();
      const row = rows?.[0];
      if (!row) {
        return new Response(JSON.stringify({ success: false, error: "Manual post not found" }), {
          status: 404,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      if (!BUFFER_TOKEN) {
        throw new Error("Missing BUFFER_ACCESS_TOKEN secret");
      }

      const fullCaption = [row.caption?.trim(), row.hashtags?.trim()].filter(Boolean).join("\n\n").trim();
      const platforms: string[] = Array.isArray(row.platforms) && row.platforms.length > 0
        ? row.platforms
        : ["linkedin", "instagram"];
      const imageUrls: string[] =
        Array.isArray(row.image_urls) && row.image_urls.filter(Boolean).length > 0
          ? row.image_urls.filter(Boolean)
          : row.image_url
            ? [row.image_url]
            : [];
      if (imageUrls.length === 0) {
        throw new Error("Manual post has no image URLs");
      }

      const toJpegUrl = (rawUrl: string): string => {
        if (rawUrl.includes("res.cloudinary.com/") && rawUrl.includes("/image/upload/")) {
          if (!rawUrl.includes("f_jpg")) {
            return rawUrl.replace("/image/upload/", "/image/upload/f_jpg,q_90/");
          }
        }
        return rawUrl;
      };

      const parseJpegInfo = (bytes: Uint8Array): { width: number; height: number; colorSpace: string } => {
        if (bytes.length < 4 || bytes[0] !== 0xff || bytes[1] !== 0xd8) {
          throw new Error("Slide image is not a valid JPEG");
        }
        let offset = 2;
        while (offset < bytes.length - 1) {
          if (bytes[offset] !== 0xff) {
            offset += 1;
            continue;
          }
          while (offset < bytes.length && bytes[offset] === 0xff) offset += 1;
          if (offset >= bytes.length) break;
          const marker = bytes[offset++];
          if (marker === 0xd9 || marker === 0xda) break; // EOI / SOS
          if (marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) continue; // standalone
          if (offset + 1 >= bytes.length) break;
          const segLen = (bytes[offset] << 8) | bytes[offset + 1];
          if (marker === 0xc0 || marker === 0xc1 || marker === 0xc2) {
            if (offset + 7 >= bytes.length) break;
            const height = (bytes[offset + 3] << 8) | bytes[offset + 4];
            const width = (bytes[offset + 5] << 8) | bytes[offset + 6];
            const comps = bytes[offset + 7];
            const colorSpace = comps === 1 ? "/DeviceGray" : comps === 4 ? "/DeviceCMYK" : "/DeviceRGB";
            return { width, height, colorSpace };
          }
          offset += segLen;
        }
        throw new Error("Could not read JPEG dimensions for PDF carousel");
      };

      const buildCarouselPdf = (slides: { bytes: Uint8Array; width: number; height: number; colorSpace: string }[]): Uint8Array => {
        const enc = new TextEncoder();
        const chunks: Uint8Array[] = [];
        let cursor = 0;
        const pushStr = (s: string) => {
          const b = enc.encode(s);
          chunks.push(b);
          cursor += b.length;
        };
        const pushBytes = (b: Uint8Array) => {
          chunks.push(b);
          cursor += b.length;
        };

        const offsets: number[] = [0]; // 1-indexed object offsets
        pushStr("%PDF-1.4\n%\xE2\xE3\xCF\xD3\n");

        const totalObjs = 2 + slides.length * 3;
        const pageIds = slides.map((_, idx) => 3 + idx * 3 + 2);

        // 1: Catalog
        offsets[1] = cursor;
        pushStr("1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n");

        // 2: Pages
        offsets[2] = cursor;
        pushStr(`2 0 obj\n<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(" ")}] /Count ${slides.length} >>\nendobj\n`);

        slides.forEach((s, idx) => {
          const imgId = 3 + idx * 3;
          const contentId = imgId + 1;
          const pageId = imgId + 2;

          // Image XObject (DCTDecode raw JPEG)
          offsets[imgId] = cursor;
          pushStr(
            `${imgId} 0 obj\n<< /Type /XObject /Subtype /Image /Width ${s.width} /Height ${s.height} /ColorSpace ${s.colorSpace} /BitsPerComponent 8 /Filter /DCTDecode /Length ${s.bytes.length} >>\nstream\n`
          );
          pushBytes(s.bytes);
          pushStr("\nendstream\nendobj\n");

          // Full-bleed content stream
          const cmd = `q\n${s.width} 0 0 ${s.height} 0 0 cm\n/Im0 Do\nQ\n`;
          offsets[contentId] = cursor;
          pushStr(`${contentId} 0 obj\n<< /Length ${cmd.length} >>\nstream\n${cmd}endstream\nendobj\n`);

          // Page object
          offsets[pageId] = cursor;
          pushStr(
            `${pageId} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${s.width} ${s.height}] /Resources << /XObject << /Im0 ${imgId} 0 R >> >> /Contents ${contentId} 0 R >>\nendobj\n`
          );
        });

        const xrefStart = cursor;
        pushStr(`xref\n0 ${totalObjs + 1}\n`);
        pushStr("0000000000 65535 f \n");
        for (let i = 1; i <= totalObjs; i++) {
          pushStr(`${String(offsets[i]).padStart(10, "0")} 00000 n \n`);
        }
        pushStr(`trailer\n<< /Size ${totalObjs + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`);

        const out = new Uint8Array(cursor);
        let pos = 0;
        for (const c of chunks) {
          out.set(c, pos);
          pos += c.length;
        }
        return out;
      };

      const createLinkedInCarouselPdfUrl = async (postId: string, urls: string[]): Promise<string> => {
        const slideData: { bytes: Uint8Array; width: number; height: number; colorSpace: string }[] = [];
        for (const u of urls) {
          const jpgUrl = toJpegUrl(u);
          const imgRes = await fetch(jpgUrl);
          if (!imgRes.ok) throw new Error(`Failed to fetch carousel slide (${imgRes.status}): ${jpgUrl}`);
          const bytes = new Uint8Array(await imgRes.arrayBuffer());
          const info = parseJpegInfo(bytes);
          slideData.push({ bytes, ...info });
        }
        const pdfBytes = buildCarouselPdf(slideData);
        const fileName = `carousels/manual_${postId}_${Date.now()}.pdf`;
        const upRes = await fetch(`${SUPABASE_URL}/storage/v1/object/social_assets/${fileName}`, {
          method: "POST",
          headers: {
            apikey: SERVICE_KEY,
            Authorization: `Bearer ${SERVICE_KEY}`,
            "Content-Type": "application/pdf",
            "x-upsert": "true",
          },
          body: pdfBytes,
        });
        if (!upRes.ok) {
          const errText = await upRes.text();
          throw new Error(`Supabase PDF upload failed (${upRes.status}): ${errText}`);
        }
        return `${SUPABASE_URL}/storage/v1/object/public/social_assets/${fileName}`;
      };

      const resolveDocumentTitle = (r: any): string => {
        if (r.title && String(r.title).trim()) return String(r.title).trim().slice(0, 120);
        const firstLine = String(r.caption || "")
          .split(/\r?\n/)
          .map((l) => l.replace(/\*\*/g, "").trim())
          .find(Boolean);
        return (firstLine || "PyRow Showcase").slice(0, 90);
      };

      const mutation = `
        mutation CreatePost($input: CreatePostInput!) {
          createPost(input: $input) {
            ... on PostActionSuccess { post { id status } }
            ... on InvalidInputError { message }
            ... on UnauthorizedError { message }
            ... on LimitReachedError { message }
            ... on UnexpectedError { message }
            ... on RestProxyError { message }
          }
        }
      `;

      const pushManual = async (
        channelId: string,
        isInstagram: boolean,
        retryAttempt = 0,
        linkedinPdfUrl: string | null = null
      ): Promise<string | null> => {
        const text = retryAttempt === 0 ? fullCaption : `${fullCaption}\n\n${"·".repeat(retryAttempt)}`;
        const postInput: Record<string, any> = {
          channelId,
          mode: BUFFER_POST_MODE || "shareNow",
          needsApproval: false,
          schedulingType: "automatic",
          text,
          assets:
            !isInstagram && linkedinPdfUrl
              ? [
                  {
                    document: {
                      title: resolveDocumentTitle(row),
                      url: linkedinPdfUrl,
                      thumbnailUrl: imageUrls[0],
                    },
                  },
                ]
              : imageUrls.map((u) => ({ image: { url: u } })),
        };
        if (isInstagram) {
          postInput.metadata = { instagram: { type: "post", shouldShareToFeed: true } };
        }
        const bRes = await fetch("https://api.buffer.com/graphql", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${BUFFER_TOKEN}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ query: mutation, variables: { input: postInput } }),
        });
        const bJson = await bRes.json();
        if (bJson.errors?.length) throw new Error(`Buffer API Error: ${bJson.errors[0]?.message}`);
        const payload = bJson.data?.createPost;
        if (payload?.message) {
          if (payload.message.includes("already got this one") && retryAttempt < 2) {
            return pushManual(channelId, isInstagram, retryAttempt + 1, linkedinPdfUrl);
          }
          throw new Error(`Buffer Post Error: ${payload.message}`);
        }
        return payload?.post?.id || null;
      };

      let linkedinPostId: string | null = null;
      let instagramPostId: string | null = null;

      try {
        if (platforms.includes("linkedin") && BUFFER_LINKEDIN_ID) {
          let linkedinPdfUrl: string | null = null;
          if (imageUrls.length > 1) {
            linkedinPdfUrl = await createLinkedInCarouselPdfUrl(row.id, imageUrls);
          }
          linkedinPostId = await pushManual(BUFFER_LINKEDIN_ID, false, 0, linkedinPdfUrl);
        }
        if (platforms.includes("instagram") && BUFFER_INSTAGRAM_ID) {
          instagramPostId = await pushManual(BUFFER_INSTAGRAM_ID, true);
        }

        await fetch(`${SUPABASE_URL}/rest/v1/manual_social_posts?id=eq.${row.id}`, {
          method: "PATCH",
          headers: {
            apikey: SERVICE_KEY,
            Authorization: `Bearer ${SERVICE_KEY}`,
            "Content-Type": "application/json",
            Prefer: "return=minimal",
          },
          body: JSON.stringify({
            status: "completed",
            published_at: new Date().toISOString(),
            buffer_linkedin_id: linkedinPostId,
            buffer_instagram_id: instagramPostId,
            error_message: null,
            updated_at: new Date().toISOString(),
          }),
        });

        return new Response(
          JSON.stringify({
            success: true,
            id: row.id,
            linkedin_post_id: linkedinPostId,
            instagram_post_id: instagramPostId,
          }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      } catch (pubErr: any) {
        await fetch(`${SUPABASE_URL}/rest/v1/manual_social_posts?id=eq.${row.id}`, {
          method: "PATCH",
          headers: {
            apikey: SERVICE_KEY,
            Authorization: `Bearer ${SERVICE_KEY}`,
            "Content-Type": "application/json",
            Prefer: "return=minimal",
          },
          body: JSON.stringify({
            status: "failed",
            error_message: pubErr?.message || "Publish failed",
            updated_at: new Date().toISOString(),
          }),
        });
        throw pubErr;
      }
    }

    // ── 3. ACTION: generate-image / run-daily-post / trigger-day / trigger-next ──
    if (
      action === "generate-image" ||
      action === "run-daily-post" ||
      action === "trigger-next" ||
      action === "trigger-day"
    ) {
      const isGenerateOnly = action === "generate-image";
      const dryRun = isGenerateOnly || body.dry_run === true || url.searchParams.get("dry_run") === "true";
      const targetDay = body.day_number || url.searchParams.get("day_number");

      let fetchUrl = targetDay
        ? `${SUPABASE_URL}/rest/v1/social_content_calendar?day_number=eq.${targetDay}&limit=1`
        : `${SUPABASE_URL}/rest/v1/social_content_calendar?status=eq.pending&order=day_number.asc&limit=1`;

      // A. Fetch row
      const fetchRes = await fetch(fetchUrl, {
        headers: {
          apikey: SERVICE_KEY,
          Authorization: `Bearer ${SERVICE_KEY}`,
        },
      });
      const rows: any[] = await fetchRes.json();
      if (!rows || rows.length === 0) {
        return new Response(
          JSON.stringify({ success: false, error: "No matching row found in calendar." }),
          { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      const row = rows[0];

      // B. Resolve Post Image (Use existing image_url when posting, or force-generate if action=generate-image)
      let publicImageUrl: string | null = isGenerateOnly ? null : row.image_url;
      const isBlankTest = !publicImageUrl || publicImageUrl.includes("1796053280810");

      const buildPyRowPrompt = (r: any) => {
        const style = String(r.ad_style || "").toLowerCase();
        const weekIdx = Math.floor(((Number(r.day_number) || 1) - 1) / 7) % 4;
        const cleanSuffix = "ultra-realistic 8K, commercial luxury aesthetic, no text, no letters, no logos, no watermarks, no people, no spreadsheets, no tables";

        if (style.includes("split") || style.includes("comparison")) {
          const variants = [
            "Dark luxury tech studio, cinematic dual lighting with subtle amber glow on left and vibrant neon purple and cyan raytracing on right, sleek reflective black glass desk",
            "Split-tone modern obsidian architectural corridor, warm bronze light on left contrasting with cool ultraviolet and electric blue glow on right, glossy floor",
            "Minimalist dark hardware showcase desk with warm coral rim light left and deep violet neon edge right, moody studio atmosphere",
            "Futuristic dual-spectrum glass prism chamber, warm gold reflection left and crisp indigo-cyan laser refraction right, dark obsidian backdrop",
          ];
          return `${variants[weekIdx]}, ${cleanSuffix}`;
        }
        if (style.includes("cyber") || style.includes("glassmorphic")) {
          const variants = [
            "Futuristic 3D luxury tech digital art of floating crystalline geometric glass nodes, illuminated by vibrant glowing neon purple, ultraviolet and electric cyan laser lines, dark obsidian reflective surface",
            "Abstract 3D translucent frosted glass spheres suspended in dark space with glowing magenta and cyan volumetric light beams",
            "Sleek dark cybernetic obsidian monoliths with subtle glowing violet edge illumination and floating refractive glass shards",
            "Luxury dark futuristic neural mesh sculpture made of polished obsidian and glowing electric purple fiber optics",
          ];
          return `${variants[weekIdx]}, Octane render, ${cleanSuffix}`;
        }
        if (style.includes("checklist") || style.includes("audit")) {
          const variants = [
            "Minimalist ultra-modern dark architectural office lounge with soft violet ambient cove lighting, matte obsidian marble desk, sleek glass accent",
            "Executive twilight glass boardroom overlooking city lights, subtle purple LED architectural ceiling strips, clean dark stone table",
            "Luxury dark slate minimalist studio desk with warm recessed lighting and deep indigo shadow gradients, shallow depth of field",
            "Contemporary dark concrete and smoked glass executive suite at dusk with soft lavender ambient reflections",
          ];
          return `${variants[weekIdx]}, ${cleanSuffix}`;
        }
        if (style.includes("metric") || style.includes("stat")) {
          const variants = [
            "Abstract 3D luxury purple and obsidian glass ribbons rising in dynamic upward momentum, dramatic rim lighting, glowing cyan highlights, deep dark space",
            "Sleek 3D ascending geometric crystal steps illuminated by vibrant violet and emerald-cyan volumetric light rays",
            "Minimalist 3D sculpted liquid chrome and ultraviolet waves sweeping upward against matte obsidian backdrop",
            "Futuristic 3D precision optical light trails curving upward in a dark luxury obsidian chamber, neon purple and cyan accents",
          ];
          return `${variants[weekIdx]}, Octane render, ${cleanSuffix}`;
        }
        if (style.includes("blueprint") || style.includes("tech")) {
          const variants = [
            "Deep midnight blue and ultraviolet architectural tech blueprint aesthetic, glowing 3D circuit pathways and sleek abstract geometric light lines on matte dark slate",
            "Isometric 3D glowing glass server modules connected by luminous cyan and violet fiber optic beams on dark obsidian ground",
            "Clean architectural dark indigo grid chamber with subtle glowing laser topology lines and floating translucent glass planes",
            "Modern dark aerospace-grade matte slate surface with precision glowing violet and electric blue schematic light traces",
          ];
          return `${variants[weekIdx]}, ${cleanSuffix}`;
        }
        if (style.includes("quote") || style.includes("insight")) {
          const variants = [
            "Atmospheric moody executive studio lighting over dark brushed metal and subtle violet velvet texture, minimalist luxury editorial backdrop",
            "Dramatic soft overhead spotlight on dark obsidian architectural stone with deep purple ambient edge glow",
            "Minimalist dark luxury stage with subtle volumetric violet mist and matte charcoal acoustic wall texture",
            "Moody high-contrast editorial studio backdrop of dark anodized titanium with soft indigo rim lighting",
          ];
          return `${variants[weekIdx]}, ${cleanSuffix}`;
        }
        const execVariants = [
          "Modern luxury startup office workspace at golden hour, commercial advertising photography. On the right side of the clean white desk sits a sleek modern laptop with glowing purple screen, coffee mug, and indoor green plant. Large floor-to-ceiling windows show a stunning modern city skyline bathed in warm sunset golden light",
          "Bright sunlit Scandinavian-luxury founder studio desk with sleek aluminum laptop, ceramic espresso cup, minimalist glass divider, overlooking morning city skyline",
          "High-end modern architectural office desk at sunset with warm amber sunlight, clean white marble surface, closed sleek dark laptop and indoor bonsai plant",
          "Contemporary executive penthouse workspace bathed in soft morning light, clean desk on right with modern monitor and greenery, panoramic glass city view",
        ];
        return `${execVariants[weekIdx]}, shallow depth of field, sharp focus, ${cleanSuffix}`;
      };

      if (isBlankTest) {
        // Generate clean FLUX.1 background via Cloudflare AI (never pass text/spreadsheet descriptions to FLUX)
        const prompt = buildPyRowPrompt(row);

        const cfRes = await fetch(
          `https://api.cloudflare.com/client/v4/accounts/${CLOUDFLARE_ACCOUNT_ID}/ai/run/@cf/black-forest-labs/flux-1-schnell`,
          {
            method: "POST",
            headers: {
              Authorization: `Bearer ${CLOUDFLARE_API_TOKEN}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ prompt }),
          }
        );

        if (!cfRes.ok) {
          const cfErr = await cfRes.text();
          throw new Error(`Cloudflare AI error (${cfRes.status}): ${cfErr}`);
        }

        const cfJson = await cfRes.json();
        const base64Data = cfJson.result?.image;
        if (!base64Data) throw new Error("No image data returned from Cloudflare");

        // C. Convert base64 to binary and upload to Supabase Storage
        const binaryString = atob(base64Data);
        const bytes = new Uint8Array(binaryString.length);
        for (let i = 0; i < binaryString.length; i++) {
          bytes[i] = binaryString.charCodeAt(i);
        }

        const fileName = `posts/day_${row.day_number}_${Date.now()}.png`;
        const uploadRes = await fetch(
          `${SUPABASE_URL}/storage/v1/object/social_assets/${fileName}`,
          {
            method: "POST",
            headers: {
              apikey: SERVICE_KEY,
              Authorization: `Bearer ${SERVICE_KEY}`,
              "Content-Type": "image/png",
              "x-upsert": "true",
            },
            body: bytes,
          }
        );

        if (!uploadRes.ok) {
          const upErr = await uploadRes.text();
          throw new Error(`Supabase Storage upload error: ${upErr}`);
        }

        publicImageUrl = `${SUPABASE_URL}/storage/v1/object/public/social_assets/${fileName}`;
      }

      // D. Post via Buffer GraphQL
      let linkedinPostId: string | null = null;
      let instagramPostId: string | null = null;

      if (!dryRun && BUFFER_TOKEN) {
        const caption = [
          `${row.headline_main} ${row.headline_highlight || ""}`.trim(),
          row.slogan ? `\n${row.slogan}` : "",
          "\n",
          row.caption || "",
          "\n",
          row.cta_badge ? `👉 ${row.cta_badge}` : "",
          "🌐 pyrow.in  |  📧 support@pyrow.in\n",
          row.hashtags || "",
        ]
          .filter(Boolean)
          .join("\n");

        // Default to "shareNow" so posts are published live to LinkedIn & Instagram immediately
        const shareMode = body.mode || url.searchParams.get("mode") || "shareNow";

        const mutation = `
          mutation CreatePost($input: CreatePostInput!) {
            createPost(input: $input) {
              ... on PostActionSuccess {
                post { id status }
              }
              ... on InvalidInputError {
                message
              }
              ... on UnauthorizedError {
                message
              }
              ... on LimitReachedError {
                message
              }
              ... on UnexpectedError {
                message
              }
              ... on RestProxyError {
                message
              }
            }
          }
        `;

        // Prevent Buffer duplicate post spam filter on Redos / Reposts:
        // Social platforms & Buffer block identical text posted in the same hour.
        // We append a subtle discrete symbol and auto-retry if Buffer detects duplication.
        const symList = ["·", "✦", "⚡", "✨", "🔹", "▫️", "🚀", "💡"];
        const randSym = symList[Math.floor(Math.random() * symList.length)];
        const baseCaptionWithSym = `${caption}\n\n${randSym}`;

        const pushToBuffer = async (channelId: string, isInstagram: boolean = false, retryAttempt = 0): Promise<string | null> => {
          const attemptText = retryAttempt === 0
            ? baseCaptionWithSym
            : `${caption}\n\n${randSym} ${"·".repeat(retryAttempt + 1)}`;

          const postInput: any = {
            channelId,
            mode: shareMode,
            needsApproval: false,
            schedulingType: "automatic",
            text: attemptText,
            assets: [
              {
                image: {
                  url: publicImageUrl,
                },
              },
            ],
          };

          if (isInstagram) {
            postInput.metadata = {
              instagram: {
                type: "post",
                shouldShareToFeed: true,
              },
            };
          }

          const bRes = await fetch("https://api.buffer.com/graphql", {
            method: "POST",
            headers: {
              Authorization: `Bearer ${BUFFER_TOKEN}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              query: mutation,
              variables: { input: postInput },
            }),
          });
          const bJson = await bRes.json();
          if (bJson.errors && bJson.errors.length > 0) {
            console.error(`Buffer GraphQL Error for ${channelId}:`, bJson.errors);
            throw new Error(`Buffer API Error: ${bJson.errors[0]?.message}`);
          }
          const payload = bJson.data?.createPost;
          if (payload?.message) {
            if (payload.message.includes("already got this one") && retryAttempt < 3) {
              console.log(`[Buffer] Duplicate detected for ${channelId}, auto-retrying with variation ${retryAttempt + 1}...`);
              return pushToBuffer(channelId, isInstagram, retryAttempt + 1);
            }
            console.error(`Buffer Action Error for ${channelId}:`, payload.message);
            throw new Error(`Buffer Post Error: ${payload.message}`);
          }
          return payload?.post?.id || null;
        };

        if (BUFFER_LINKEDIN_ID) linkedinPostId = await pushToBuffer(BUFFER_LINKEDIN_ID, false);
        if (BUFFER_INSTAGRAM_ID) instagramPostId = await pushToBuffer(BUFFER_INSTAGRAM_ID, true);
      }

      // E. Save generated image_url (if generate-only) or mark row completed in Supabase
      if (isGenerateOnly) {
        await fetch(`${SUPABASE_URL}/rest/v1/social_content_calendar?id=eq.${row.id}`, {
          method: "PATCH",
          headers: {
            apikey: SERVICE_KEY,
            Authorization: `Bearer ${SERVICE_KEY}`,
            "Content-Type": "application/json",
            Prefer: "return=minimal",
          },
          body: JSON.stringify({
            image_url: publicImageUrl,
            updated_at: new Date().toISOString(),
          }),
        });
      } else if (!dryRun) {
        await fetch(`${SUPABASE_URL}/rest/v1/social_content_calendar?id=eq.${row.id}`, {
          method: "PATCH",
          headers: {
            apikey: SERVICE_KEY,
            Authorization: `Bearer ${SERVICE_KEY}`,
            "Content-Type": "application/json",
            Prefer: "return=minimal",
          },
          body: JSON.stringify({
            status: "completed",
            image_url: publicImageUrl,
            published_at: new Date().toISOString(),
            buffer_linkedin_id: linkedinPostId,
            buffer_instagram_id: instagramPostId,
            updated_at: new Date().toISOString(),
          }),
        });
      }

      return new Response(
        JSON.stringify({
          success: true,
          dry_run: dryRun,
          day_number: row.day_number,
          headline: row.headline_main,
          image_url: publicImageUrl,
          linkedin_post_id: linkedinPostId,
          instagram_post_id: instagramPostId,
        }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    return new Response(JSON.stringify({ error: `Unknown action '${action}'` }), {
      status: 400,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err: any) {
    return new Response(JSON.stringify({ success: false, error: err.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
