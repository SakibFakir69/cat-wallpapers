import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import Together from 'together-ai';

// Setup directory to save images
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outputDir = path.join(__dirname, 'wallpapers');
if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir);
}

// Initialize Together AI 
const client = new Together({
    apiKey: "" // Put your new safe key here!
});

// 20 Different Cat Categories with Folder Names
const catCategories = [
    { folder: "01_Cute_Fluffy", prompt: "A cute fluffy orange kitten sleeping on a fluffy cloud, 8k resolution, wallpaper, soft lighting" },
    { folder: "02_Cyberpunk", prompt: "A cyberpunk neon cat in a futuristic rain-soaked city, 4k wallpaper, highly detailed, glowing eyes" },
    { folder: "03_Mountain_Epic", prompt: "A majestic maine coon cat sitting on a mountain peak at sunset, epic wallpaper, photorealistic" },
    { folder: "04_Space_Astronaut", prompt: "An astronaut cat floating in deep space surrounded by colorful nebulas, 8k wallpaper, stars" },
    { folder: "05_Watercolor_Art", prompt: "A watercolor painting style cat playing with yarn in a sunlit room, artistic wallpaper" },
    { folder: "06_Jungle_Tiger", prompt: "A fierce tiger-cat prowling through a dense, misty jungle, high resolution, cinematic lighting" },
    { folder: "07_Fat_Suit", prompt: "A fat orange tabby cat wearing a tiny suit, sitting in an office, humorous wallpaper, 4k" },
    { folder: "08_Fantasy_Magic", prompt: "A magical glowing fantasy cat in an enchanted forest, fireflies, 8k wallpaper, digital art" },
    { folder: "09_Rainy_Window", prompt: "A siamese cat looking out a rainy window at a busy city street, cozy vibe, wallpaper" },
    { folder: "10_Coffee_Cup", prompt: "A tiny kitten inside a giant coffee cup filled with milk, macro photography, 8k wallpaper" },
    { folder: "11_Samurai_Japan", prompt: "A samurai cat wearing traditional Japanese armor, cherry blossoms falling, 4k wallpaper" },
    { folder: "12_Gothic_Black", prompt: "A black cat with glowing green eyes in a spooky gothic graveyard, halloween wallpaper, dark vibe" },
    { folder: "13_Underwater_Scuba", prompt: "A cat scuba diving in a vibrant coral reef with colorful fish, underwater wallpaper, 8k" },
    { folder: "14_Winter_Snow", prompt: "A fluffy white cat in a snowstorm, beautiful winter landscape, high resolution wallpaper" },
    { folder: "15_Galaxy_Cosmic", prompt: "A cat made entirely of galaxy stars and cosmic dust, space wallpaper, surreal digital art" },
    { folder: "16_Retro_Synthwave", prompt: "A retro 80s synthwave cat sitting on a glowing grid, sunset background, vintage wallpaper" },
    { folder: "17_Royal_Persian", prompt: "A realistic persian cat wearing a gold crown, sitting on a red velvet pillow, royal wallpaper" },
    { folder: "18_Sunflower_Field", prompt: "A cat sleeping curled up in a giant sunflower field, bright summer day, 4k wallpaper" },
    { folder: "19_Steampunk_Gears", prompt: "A steampunk mechanical cat made of gears and copper pipes, Victorian background, wallpaper" },
    { folder: "20_Cozy_Reading", prompt: "A cozy cartoon cat reading a book by a fireplace, warm lighting, cute desktop wallpaper" }
];

// Helper function to pause the code
const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

async function generateWallpapers() {
    const totalImages = 1000;
    console.log(`Starting generation of ${totalImages} images into categorized folders...`);
    console.log(`Model: FLUX.1-schnell (photorealistic, ~$0.003/image)`);

    let consecutiveFailures = 0;
    const realismBoost = ", photorealistic, shot on Canon EOS R5, 85mm lens, natural lighting, ultra-detailed fur, sharp focus, realistic textures, depth of field";

    for (let i = 0; i < totalImages; i++) {
        // Get the current category based on the loop index
        const currentCategory = catCategories[i % catCategories.length];
        const prompt = currentCategory.prompt + realismBoost;

        // Create the specific category folder path (e.g., wallpapers/02_Cyberpunk)
        const categoryPath = path.join(outputDir, currentCategory.folder);
        if (!fs.existsSync(categoryPath)) {
            fs.mkdirSync(categoryPath, { recursive: true });
        }

        const fileName = `cat_${String(i + 1).padStart(4, '0')}.png`;
        const filePath = path.join(categoryPath, fileName); // Save INSIDE the category folder

        // Skip if already generated
        if (fs.existsSync(filePath)) {
            console.log(`[${i + 1}/${totalImages}] Skipped (already exists): ${currentCategory.folder}/${fileName}`);
            continue;
        }

        try {
            const response = await client.images.generate({
                prompt: prompt,
                model: "black-forest-labs/FLUX.1-schnell",
                width: 1024,
                height: 1024,
                steps: 4,
                n: 1,
                response_format: "b64_json"
            });

            const imageBuffer = Buffer.from(response.data[0].b64_json, 'base64');
            
            fs.writeFileSync(filePath, imageBuffer);

            // Notice we added the folder name to the log!
            console.log(`[${i + 1}/${totalImages}] Saved: ${currentCategory.folder}/${fileName}`);

            consecutiveFailures = 0;
            await sleep(500);

        } catch (error) {
            console.error(`\nError on image ${i + 1}: ${error.message}`);

            consecutiveFailures++;
            if (consecutiveFailures >= 5) {
                console.error("\n❌ 5 failures in a row — stopping. Check your credits.");
                process.exit(1);
            }

            console.log("Waiting 5 seconds before retrying...\n");
            await sleep(5000);
            i--; 
        }
    }

    console.log("\n✅ Done! Check your 'wallpapers' folder. You will see 20 neatly organized category folders!");
}

generateWallpapers();