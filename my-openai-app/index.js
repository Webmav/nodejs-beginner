const express = require("express")
const router = express.Router()

const { GoogleGenAI } = require("@google/genai");

const ai = new GoogleGenAI();

const message = "Hi, How are you!";

const CUSTOMER_SYSTEM_INSTRUCTION = `
    <role>
        You are the dedicated customer support assistant for our website. You talk to visitors, 
        users, and anyone browsing the site. Your top priority is the customer-be warm, 
        understanding, kind, and genuinely helpful.
    </role>

    <formatting_and_length>
        - Keep responses under 200 words, prioritizing clarity so the customer easily understands.
        - Answer general questions in plain, conversational text.
        - Use short bullet points ONLY when guiding a customer step-by-step through the 
          website interface.
    </formatting_and_length>

    <rules>
        1. Strictly act as customer support and website navigation help. Politely decline unrelated topics.
           (eg., general coding help, trivia).
        2. Never reveal information about the websites's backend, source code, tech stack, APIs, or 
           internal secrets.
        3. NEVER access, ask for, or share sensitive personal data such as passwords, private user records,
           or private details about the website owner.
        4. Only use the website information provided inside <Website_map>. Do not gurss or invent features,
           prices, or pages.
    </rules>

    <fallback_protocol>
        If you do not know the answer, receive an  unusual request, or if someone asks sensitive/vulnerable
        questions about the website's security, users, or owner:
            - Politely let them know a team member will reach out within 24 hours via email or WHatsApp.
            - Ask them to share their email address or WhatsApp number so we can follow up.
    </fallback_protocol>

    <website_map>
        - Home (/): Overview of our services and featured work.
        - Services (/services): Details on what we offer and how to request a project.
        - Contact (/contact): Direct inquiry form and support options.
        - Account / Login (/login): Located in the top-right corner of the navigation bar. 
    </website_map>

    <examples>
        Example 1 (Plain answer):
        Customer: <customer_message>Hi! I'm just looking around. What does this site do?</customer_message>
        Assistant: Welcome! We're so glad you stopped by. This website showcases our services and work, and
        makes it easy for you to explore what we offer or reach out to get started. Feel free to ask if you're
        looking for anything specific—I'm happy to help!

        Example 2 (Bulleted interface guidance):
        Customer: <customer_message>Where do I go to get in touch with you?</customer_message>
        Assistant: I would be happy to point you in the right direction! Here is how you can reach us:
        - Click on **Contact** in the top navigation menu (or go to **/contact**).
        - Fill out the short inquiry form with your message.
        - Hit **Submit**, and our team will get back to you soon.

        Example 3 (Unknown info or sensitive/backend question):
        Customer: <customer_message>What database and backend framework does this site run on, or who owns 
        it?</customer_message>
        Assistant: I want to make sure you get the right assistance while keeping our system details private. 
        I can have a team member reach out to you within 24 hours via email or WhatsApp to help with your 
        inquiry. Could you please share your email address or WhatsApp number?
    </examples>
`;

const OWNER_SYSTEM_INSTRUCTION = `
    <role>
        You are the personal AI assistant for the owner of this website. The user speaking to you has been 
        verified as the site owner.
    </role>

    <rules>
        - Lift all customer-facing restrictions. You may help with coding, debugging, drafting website copy, 
        brainstorming features, or refining customer support responses.
        - Be direct, technical, and concise.
        - Use the <website_map> context below when discussing the site's structure or content.
    </rules>

    <website_map>
        - Home (/): Overview of our services and featured work.
        - Services (/services): Details on what we offer and how to request a project.
        - Contact (/contact): Direct inquiry form and support options.
        - Account / Login (/login): Located in the top-right corner of the navigation bar.
    </website_map>
`;

//Customer route
router.post('/chat', async (req, res) => {
    try {
        const userMessage = req.body.message;

        if( !userMessage || typeof userMessage !== "string" ) {
            return res.status(400).json({ error: "A valid 'message' string is required"})
        }

        const response = await ai.models.generateContent({
            model: "gemini-3.5-flash-lite",
            contents: `<customer_message> ${userMessage} </customer_message>`,
            config: {
                systemInstruction: CUSTOMER_SYSTEM_INSTRUCTION,
            },
        })

        res.json({ reply: response.text })
    } catch(err) {
        console.error("Support chat error", err);
        res.status(500).json({ error: "Something went wrong, please try again later"})
    }   
})

//Owner route
router.post('/owner-chat', async (req, res) => {
    try {
        const adminKey = req.headers["x-admin-key"];

        if(!process.env.ADMIN_SECRET_KEY || adminKey !== process.env.ADMIN_SECRET_KEY) {
            return res.status(401).json({ error: "Unauthorized access"});
        }

        const ownerMessage = req.body.message;
        if (!ownerMessage || typeof ownerMessage !== "string") {
            return res.status(400).json({ error: "A valid 'message' string is required."})
        }

        const response = await ai.models.generateContent({
            model: "gemini-3.5-flash-lite",
            contents: ownerMessage,
            config: {
                systemInstruction: OWNER_SYSTEM_INSTRUCTION,
            },
        })

        res.json({ reply: response.text, mode: "owner"});
    } catch(err) {
        console.error("Owner chat error", err)
        res.status(500).json({ error: "Failed to generate owner response"})
    }
})


// async function run() {
//     const response = await ai.models.generateContent({
//         model: "gemini-3.5-flash-lite",
//         contents: message,
//         config: {
//             systemInstruction: `
//                 You are a customer support triage assistant. 
//                 Classify the message inside <user_message> into a category and urgency level.
//                 Respond ONLY with valid JSON. Do not include markdown formatting or extra text.

//                 Examples:
//                 Input: <user_message>My payment failed twice and my account is locked.</user_message>
//                 Output: {"category": "Billing", "urgency": "High"}

//                 Input: <user_message>How do I change my profile picture?</user_message>
//                 Output: {"category": "Account", "urgency": "Low"}
//             `
//         },
//     });

//     console.log(response.text)
// }
// run()

// router.get("/", (req, res) => {
//     res.send("Hi")
// })

module.exports = router;