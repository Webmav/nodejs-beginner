const { GoogleGenAI } = require("@google/genai");

const client = new GoogleGenAI();

async function run() {
    const response = await client.models.generateContent({
        model: "gemini-2.5-flash",
        input: "Say hello in three different languages.",
    });

    console.log(response.text)
}

run()