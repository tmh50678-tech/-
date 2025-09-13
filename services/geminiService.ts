import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const enrichResponseSchema = {
    type: Type.OBJECT,
    properties: {
        enrichedItems: {
            type: Type.ARRAY,
            description: "The list of enriched items.",
            items: {
                type: Type.OBJECT,
                properties: {
                    originalName: { type: Type.STRING, description: "The original item name provided by the user." },
                    standardizedName: { type: Type.STRING, description: "A standardized, professional name for the item." },
                    estimatedMarketPrice: { type: Type.NUMBER, description: "An estimated current market price for a single unit of the item." },
                    potentialSuppliers: {
                        type: Type.ARRAY,
                        description: "An array of 2-3 potential supplier names for this item.",
                        items: { type: Type.STRING }
                    }
                },
                required: ["originalName", "standardizedName", "estimatedMarketPrice", "potentialSuppliers"]
            }
        }
    }
};


export const enrichRequisitionItems = async (items: {name: string, quantity: number}[]): Promise<any> => {
    const itemDescriptions = items.map(item => `${item.quantity} x ${item.name}`).join(', ');
    const prompt = `
        You are a professional procurement expert for a luxury hotel chain.
        Analyze the following list of purchase requisition items.
        For each item, provide a standardized professional name, an estimated current market price in SAR, and a list of 2-3 potential suppliers.
        The items are: ${itemDescriptions}.
        Return the result in a structured JSON format.
    `;

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: enrichResponseSchema,
            },
        });

        const jsonStr = response.text.trim();
        if (jsonStr) {
            return JSON.parse(jsonStr);
        }
        return null;
    } catch (error) {
        console.error("Error enriching items with Gemini:", error);
        return null;
    }
};

export const generateJustification = async (items: {name: string, quantity: number}[]): Promise<string> => {
    const itemList = items.map(i => `${i.quantity} of ${i.name}`).join(', ');
    const prompt = `Write a professional business justification for a purchase requisition containing these items: ${itemList}. Explain their importance for hotel operations.`;
    
    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
        });
        return response.text;
    } catch (error) {
        console.error("Error generating justification:", error);
        return "Could not generate justification.";
    }
};
