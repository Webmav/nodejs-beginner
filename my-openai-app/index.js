const OpenAI = require("openai");

const client = new OpenAI;

async function run() {
    const response = await client.responses.create({
        model: "gpt-6.2-astra",
        input: "Say hello in three different languages.",
    });

    console.log(response.output_text)
}

run()