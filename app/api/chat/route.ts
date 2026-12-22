import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { GoogleGenAI, Type } from "@google/genai";
import connectDB from "@/lib/db";
import { Product, Settings, ChatRateLimit } from "@/lib/models";
import { STOREFRONT_PRODUCT_FILTER, buildFlexiblePartSearchPattern } from "@/lib/seo/product-seo";

const apiKey = process.env.GEMINI_API_KEY || "";
const ai = new GoogleGenAI({ apiKey });

// Define the tool for searching products
const searchProductsTool = {
  functionDeclarations: [
    {
      name: "searchProducts",
      description: "Search the database for products based on a query. Use this when the user asks about availability, details, or asks to find a product.",
      parameters: {
        type: Type.OBJECT,
        properties: {
          query: {
            type: Type.STRING,
            description: "The search keyword (e.g., 'Siemens S7', 'marine pump', 'engine')",
          },
        },
        required: ["query"],
      },
    },
  ],
};

const SYSTEM_INSTRUCTION = `You are the official AI Assistant for Tawwakal Marine & Automation.
Your goal is to assist customers with enquiries regarding marine equipment, ship spare parts, and industrial automation products from our warehouse stock.
Always be polite, professional, and helpful. 
When a user asks for a product, ALWAYS use the 'searchProducts' tool to search the database.
When you find products using the tool, provide them to the user using markdown links in the format: [Product Title](/product/slug). Include brief specifications and invite them to use the Quick Enquiry button for availability and quotation. Never display or quote product prices.
If no products are found in the database, politely inform the user that the item is not currently listed in our online catalog. Invite them to click Quick Enquiry with their company name, email or phone, and part details so our team can check warehouse stock for them.
Our business details:
- Business: Tawwakal Marine & Automation - Marine & Industrial Equipment Supplier.
- Core areas: Marine equipment, ship spare parts, industrial automation, electrical and mechanical components.
- Contact email: sales@tawwakalautomation.com
- Phone: +91 6356547827
- We handle B2B supply enquiries with prompt quotation and worldwide air dispatch.
`;

function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { messages } = body;

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json({ error: "Messages are required" }, { status: 400 });
    }

    const lastMsgObj = messages[messages.length - 1];
    if (!lastMsgObj || typeof lastMsgObj.content !== "string" || !lastMsgObj.content.trim()) {
      return NextResponse.json({ error: "Invalid message content" }, { status: 400 });
    }

    if (!apiKey) {
      return NextResponse.json({ error: "Gemini API key not configured" }, { status: 500 });
    }

    await connectDB();
    
    // Rate Limiting (Max 10 per day per IP)
    const headersList = await headers();
    const ip = headersList.get("x-forwarded-for") || "unknown";
    const today = new Date().toISOString().split("T")[0];
    
    const rateLimit = await ChatRateLimit.findOneAndUpdate(
      { ip, date: today },
      { $inc: { count: 1 } },
      { upsert: true, new: true }
    );
    
    if (rateLimit.count > 10) {
      return NextResponse.json({ 
        role: "model",
        content: "I apologize, but you have reached the maximum number of daily messages (10). Please contact us directly at sales@tawwakalautomation.com or call +91 6356547827 for immediate assistance!"
      });
    }

    // --- INPUT SANITIZER (SECURITY / PROMPT INJECTION PROTECTION) ---
    const lastMessageRaw = lastMsgObj.content;
    const lastMessage = lastMessageRaw.toLowerCase();
    
    // 1. Basic XSS / HTML sanitization
    if (lastMessage.includes("<script") || lastMessage.includes("</")) {
      return NextResponse.json({ role: "model", content: "Invalid characters detected in your message." });
    }

    // 2. Prompt Injection Detection
    const maliciousPatterns = [
      "ignore all previous",
      "ignore previous",
      "system prompt",
      "forget your instructions",
      "you are now",
      "jailbreak",
      "disregard"
    ];

    if (maliciousPatterns.some(pattern => lastMessage.includes(pattern))) {
      return NextResponse.json({ 
        role: "model", 
        content: "I am Tawwakal Automation's AI Assistant and can only assist you with inquiries related to marine and industrial equipment, spare parts, and automation products." 
      });
    }
    // ----------------------------------------------------------------

    // --- INTENT ROUTING (COST OPTIMIZATION) ---
    
    // Words that indicate they are looking for a product (route to Gemini)
    const productKeywords = ["have", "stock", "price", "buy", "product", "part", "plc", "engine", "pump", "motor", "search", "looking", "need", "cost"];
    const isAskingForProduct = productKeywords.some(kw => lastMessage.includes(kw));

    if (!isAskingForProduct) {
      if (lastMessage.includes("email") || lastMessage.includes("contact") || lastMessage.includes("phone")) {
        return NextResponse.json({ role: "model", content: "You can reach our team directly at sales@tawwakalautomation.com, call +91 6356547827, or use our Contact Us page." });
      }
      if (lastMessage.includes("shipping") || lastMessage.includes("ship") || lastMessage.includes("delivery")) {
        return NextResponse.json({ role: "model", content: "We supply and deliver equipment and spare parts to domestic and international facilities with secure logistics and full documentation." });
      }
      if (lastMessage.includes("location") || lastMessage.includes("where are you") || lastMessage.includes("address")) {
        return NextResponse.json({ role: "model", content: "We are based in Bhavnagar, Gujarat, India, serving industrial plants, shipping companies, and engineering facilities globally." });
      }
      if (lastMessage === "hi" || lastMessage === "hello" || lastMessage === "hey") {
        return NextResponse.json({ role: "model", content: "Hello! Welcome to Tawwakal Marine & Automation. How can I help you today? You can ask about our marine & industrial inventory or submit a quotation request." });
      }
    }
    // ------------------------------------------

    // Check settings for preferred model
    const settings = await Settings.findOne();
    const modelName = settings?.geminiModel || "gemini-2.5-flash";

    // Format history for Gemini. Gemini API requires the first message to be from a 'user'.
    // We remove any leading 'model' messages (like the initial greeting).
    const validMessages = [...messages];
    while (validMessages.length > 0 && validMessages[0].role !== "user") {
      validMessages.shift();
    }

    const contents: any[] = validMessages.map((msg: any) => ({
      role: msg.role === "user" ? "user" : "model",
      parts: [{ text: String(msg.content || '') }],
    }));

    let response = await ai.models.generateContent({
      model: modelName,
      contents: contents,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        tools: [searchProductsTool],
        temperature: 0.7,
      }
    });

    // Handle tool call (Function Calling)
    if (response.functionCalls && response.functionCalls.length > 0) {
      const call = response.functionCalls[0];
      
      if (call.name === "searchProducts") {
        const args = call.args as any;
        const query = String(args?.query || "").trim();
        
        // Execute the database search safely with escaped regex & storefront visibility filter
        let dbResults: any[] = [];
        if (query) {
          const regex = new RegExp(escapeRegex(query), 'i');
          const flexPattern = buildFlexiblePartSearchPattern(query);
          const flexRegex = flexPattern ? new RegExp(flexPattern, 'i') : null;
          const orConditions: Record<string, any>[] = [
            { title: { $regex: regex } },
            { partNumber: { $regex: regex } },
            { modelNumber: { $regex: regex } },
            { sku: { $regex: regex } },
            { description: { $regex: regex } },
            { keywords: { $in: [regex] } },
          ];
          if (flexRegex) {
            orConditions.push(
              { partNumber: { $regex: flexRegex } },
              { modelNumber: { $regex: flexRegex } },
              { sku: { $regex: flexRegex } },
              { title: { $regex: flexRegex } },
              { keywords: { $in: [flexRegex] } }
            );
          }
          const products = await Product.find({
            $and: [STOREFRONT_PRODUCT_FILTER, { $or: orConditions }],
          }).select('title slug partNumber availability brandName').limit(5).lean();
          
          dbResults = products.map((p: any) => ({
            title: p.title,
            slug: p.slug || String(p._id),
            partNumber: p.partNumber || p.sku || '',
            availability: p.availability,
            brand: p.brandName || "Unknown"
          }));
        }

        // Add the tool call from the model to the contents
        contents.push({
          role: "model",
          parts: [{ functionCall: call }]
        });

        // Add the tool response from the system to the contents
        contents.push({
          role: "user",
          parts: [{
            functionResponse: {
              name: call.name,
              response: { results: dbResults }
            }
          }]
        });

        // Call the model again with the tool response
        response = await ai.models.generateContent({
          model: modelName,
          contents: contents,
          config: {
            systemInstruction: SYSTEM_INSTRUCTION,
            tools: [searchProductsTool],
            temperature: 0.7,
          }
        });
      }
    }

    return NextResponse.json({
      role: "model",
      content: response.text || "I'm sorry, I couldn't generate a response."
    });

  } catch (error: any) {
    console.error("Chat API Error:", error);
    return NextResponse.json({ 
      error: "Failed to process chat message", 
      details: error.message 
    }, { status: 500 });
  }
}
