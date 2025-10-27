import { GoogleGenAI, Modality } from "@google/genai";
import { JournalData } from '../types';

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const createTextPrompt = (data: JournalData): string => {
  const daantReasonsList = data.daantKhaiReasons.split('\n').filter(line => line.trim() !== '');
  const daantCount = daantReasonsList.length;
  const daantReasonText = daantCount > 0 ? data.daantKhaiReasons : 'N/A';
  const reasonLabel = daantCount > 1 ? 'Reasons' : 'Reason';

  return `
You are my journaling assistant.
Your task is to take the user-provided details and format them into a copy-paste-ready journal entry in the "Never Go To Zero" style.
Follow the format EXACTLY, including emojis, spacing, and markdown formatting (bolding).
Keep the tone chill, positive, and playful. Do not shorten anything or change the user's words. Just format the provided data beautifully.
Ensure the "Top 3 Tasks" and "Kitni Baar daant khai" reasons are listed on separate lines if the user provided them that way.

Here is the data for today's entry:
- Date: ${data.date}
- Time Started: ${data.timeStarted}
- Time Ended: ${data.timeEnded}
- Top 3 Tasks: \n${data.top3Tasks}
- Academics / Skill Work (English/Hindi): ${data.academicsEnglishHindi}
- Academics / Skill Work (Maths/Science/SST): ${data.academicsMathsScienceSST}
- Academics / Skill Work (AI/Coding/Tech/Music/Art): ${data.academicsAI}
- Fitness / Self-Care: ${data.fitness}
- Made someone smile: ${data.madeSomeoneSmile}
- Made someone laugh: ${data.madeSomeoneLaugh}
- Helped / Convinced someone for good: ${data.helpedSomeone}
- Kitni Baar daant khai: ${daantCount} times
- Daant Khai ${reasonLabel}: \n${daantReasonText}
- Mood: ${data.mood}
- Reflection (What went well): ${data.reflectionWell}
- Reflection (What almost went zero): ${data.reflectionZero}
- Reflection (Mistakes): ${data.reflectionMistakes}
- Reflection (Distractions): ${data.reflectionDistractions}
- Reflection (Tomorrow’s tweak): ${data.reflectionTweak}
- Tasks Completed: ${data.tasksCompleted}
- Focus Level (1–10): ${data.focusLevel}
- Day Rating (⭐ out of 10): ${data.dayRating}
- Total Productive Hours: ${data.productiveHours}
- Final Note: ${data.aagamModeNote}

Now, generate the formatted output using the specified "Never Go To Zero" style, starting with "⚡ NEVER GO TO ZERO JOURNAL".
`;
};


export const generateJournalEntry = async (data: JournalData): Promise<string> => {
  try {
    const prompt = createTextPrompt(data);
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    return response.text;
  } catch (error) {
    console.error("Error calling Gemini API for text generation:", error);
    throw new Error("Failed to generate journal entry. Please check your API key and try again.");
  }
};

export const generateJournalMeme = async (data: JournalData): Promise<string | null> => {
    if (!data.mood || !data.daySummary) {
        return null;
    }
    try {
        const prompt = `
        Create a meme image that visually represents a person's day.

        **Style Instructions:**
        -   **Art Style:** A simple, expressive, and cute cartoon character face (minimalist vector art style). Do not draw a full body, just the head/face.
        -   **Background:** A simple, solid, pleasant color background that complements the mood.
        -   **Text:** Use a bold, clear, all-caps, sans-serif font for the caption. Place the text at the bottom of the image, centered.

        **Content Instructions:**
        1.  **Character's Expression:** The character's face must clearly and humorously reflect this specific mood: "${data.mood}".
            -   **Detail Level:** Exaggerate the expression for comedic effect. Focus on the eyes and mouth. For example, 'Tired but satisfied' could have droopy, half-closed eyes with bags under them, but a small, content smile. 'Stressed' could have wide, frantic eyes and a tense, grimacing mouth. The emotion should be instantly readable.

        2.  **Meme Caption:** Create a short, witty, and funny caption (under 15 words) that relates to the user's day summary and a funny event.
            -   **Day Summary:** "${data.daySummary}"
            -   **Funny Thing:** "${data.funnyThing}"
            -   **Caption Examples to learn from:**
                -   If Day Summary is 'Pushed a bug to production at 5 PM' and Funny Thing is 'My cat walked on my keyboard', a great caption would be: "MY CAT DEPLOYS ON FRIDAYS."
                -   If Day Summary is 'A super productive day' and Funny Thing is 'I forgot to eat lunch', a good caption would be: "FUELED BY PURE FOCUS (AND AIR)."
                -   If Day Summary is 'Barely survived a long meeting' and Funny Thing is 'My boss made a terrible joke', a good caption would be: "SURVIVED ANOTHER MEETING THAT COULD'VE BEEN AN EMAIL."

        Generate a 1:1 square aspect ratio image based on these very specific instructions.
        `;

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash-image',
            contents: {
                parts: [{ text: prompt }],
            },
            config: {
                responseModalities: [Modality.IMAGE],
            },
        });

        for (const part of response.candidates[0].content.parts) {
            if (part.inlineData) {
              const base64ImageBytes: string = part.inlineData.data;
              return `data:image/png;base64,${base64ImageBytes}`;
            }
        }
        return null;

    } catch (error) {
        console.error("Error calling Gemini API for image generation:", error);
        throw new Error("Failed to generate the journal meme.");
    }
};


export const generateJournalImage = async (data: JournalData): Promise<string | null> => {
    if (!data.mood || !data.daySummary) {
        return null;
    }
    try {
        const prompt = `
        Create a visually stunning and artistic image that captures the essence of a person's day. This is for a personal journal, so the style should be evocative and beautiful.

        **Style Instructions:**
        -   **Art Style:** A vibrant and detailed digital painting. Aim for a cinematic and slightly surreal feel. Avoid cartoon, meme, or photorealistic styles.
        -   **Mood:** The overall mood of the image must reflect: "${data.mood}". Use color, light, and composition to convey this emotion.
        -   **No Text:** Do not include any text, letters, or numbers in the image.

        **Content Instructions:**
        Create an artistic interpretation based on the following summary of the day.
        -   **Day's Summary:** "${data.daySummary}"
        -   **A Key Moment or Funny Event:** "${data.funnyThing}"

        For example, if the mood is 'Peaceful and productive' and the summary is 'got a lot of coding done', the image could be a tranquil, glowing desk setup at dusk, with abstract code patterns subtly reflected on a screen. If the mood is 'Chaotic' and the event is 'my cat photobombed a video call', it could be a surreal digital painting of a giant, majestic cat peering into a glowing portal-like screen in a beautifully messy room.

        Generate the image based on these instructions.
        `;

        const response = await ai.models.generateImages({
            model: 'imagen-4.0-generate-001',
            prompt: prompt,
            config: {
              numberOfImages: 1,
              aspectRatio: '16:9',
            },
        });

        const base64ImageBytes: string | undefined = response.generatedImages[0]?.image.imageBytes;
        if (base64ImageBytes) {
            return `data:image/png;base64,${base64ImageBytes}`;
        }
        return null;

    } catch (error) {
        console.error("Error calling Gemini API for artistic image generation:", error);
        throw new Error("Failed to generate the journal art.");
    }
};

export const generateDailyPoem = async (data: JournalData): Promise<string> => {
  if (!data.mood || !data.daySummary) return '';
  try {
    const prompt = `
    Based on a day with the mood '${data.mood}' and a summary of '${data.daySummary}', write a short, reflective, 4-8 line poem.
    The tone should be evocative, artistic, and match the mood. Do not add a title.
    For example, if the mood is 'Peaceful and Productive', the poem could be about quiet focus and the satisfaction of accomplishment.
    If the mood is 'A little chaotic but fun', it could be about finding joy in happy accidents.
    `;
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    return response.text;
  } catch (error) {
    console.error("Error calling Gemini API for poem generation:", error);
    throw new Error("Failed to generate daily poem.");
  }
};

export const generateShortStory = async (data: JournalData): Promise<string> => {
  if (!data.funnyThing && !data.daySummary) return '';
  try {
    const prompt = `
    Take this event: '${data.funnyThing}' and this summary of the day: '${data.daySummary}'.
    Write a very short, flash-fiction story (under 150 words) based on this.
    Make it creative, imaginative, and engaging. Give it a creative, bolded title.
    For example, if the event is 'My cat photobombed a video call', the story could be from the cat's perspective, planning its moment in the spotlight.
    `;
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    return response.text;
  } catch (error) {
    console.error("Error calling Gemini API for story generation:", error);
    throw new Error("Failed to generate short story.");
  }
};