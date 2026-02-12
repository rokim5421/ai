export default {
  async fetch(request, env) {
    // Handle CORS preflight
    if (request.method === "OPTIONS") {
      return new Response(null, {
        headers: {
          "Access-Control-Allow-Origin": "*",
          "Access-Control-Allow-Methods": "POST, OPTIONS",
          "Access-Control-Allow-Headers": "Content-Type",
        }
      });
    }

    // Only allow POST
    if (request.method !== "POST") {
      return new Response(JSON.stringify({ error: "Method not allowed" }), {
        status: 405,
        headers: {
          "Content-Type": "application/json",
          "Access-Control-Allow-Origin": "*"
        }
      });
    }

    try {
      const { prompt, ratio } = await request.json();

      if (!prompt) {
        return new Response(JSON.stringify({ error: "Prompt is required" }), {
          status: 400,
          headers: {
            "Content-Type": "application/json",
            "Access-Control-Allow-Origin": "*"
          }
        });
      }

      // 🔴 GANTI dengan API key Anda dari Google AI Studio
      const GEMINI_API_KEY = "AIzaSyBNaroy9rb5xt8DQ3j_7bxAWrz4aV7n-xk";

      // Call Gemini API untuk generate gambar
      const geminiResponse = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/imagen-3.0-generate-001:generateImages?key=${GEMINI_API_KEY}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            prompt: prompt,
            numberOfImages: 1,
            aspectRatio: ratio,
            safetyFilterLevel: "block_some",
            personGeneration: "allow_adult"
          })
        }
      );

      const geminiData = await geminiResponse.json();

      if (!geminiResponse.ok) {
        console.error("Gemini API Error:", geminiData);
        return new Response(JSON.stringify({ 
          error: geminiData.error?.message || "Failed to generate image" 
        }), {
          status: geminiResponse.status,
          headers: {
            "Content-Type": "application/json",
            "Access-Control-Allow-Origin": "*"
          }
        });
      }

      // Extract image dari response
      if (geminiData.generatedImages && geminiData.generatedImages.length > 0) {
        const imageData = geminiData.generatedImages[0].imageBytes;
        const imageUrl = `data:image/png;base64,${imageData}`;

        return new Response(JSON.stringify({ 
          image: imageUrl,
          prompt: prompt,
          ratio: ratio
        }), {
          status: 200,
          headers: {
            "Content-Type": "application/json",
            "Access-Control-Allow-Origin": "*"
          }
        });
      } else {
        return new Response(JSON.stringify({ 
          error: "No image generated" 
        }), {
          status: 500,
          headers: {
            "Content-Type": "application/json",
            "Access-Control-Allow-Origin": "*"
          }
        });
      }

    } catch (error) {
      console.error("Worker Error:", error);
      return new Response(JSON.stringify({ 
        error: error.message || "Internal server error" 
      }), {
        status: 500,
        headers: {
          "Content-Type": "application/json",
          "Access-Control-Allow-Origin": "*"
        }
      });
    }
  }
};
