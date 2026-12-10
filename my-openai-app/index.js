const { GoogleGenAI } = require("@google/genai");

const ai = new GoogleGenAI();

async function run() {
    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: "Say hello in three different languages.",
    });

    console.log(response.text)
}

run()