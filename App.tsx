import React, { useState, useCallback } from 'react';
import { JournalData } from './types';
import { generateJournalEntry, generateJournalMeme, generateJournalImage, generateDailyPoem, generateShortStory } from './services/geminiService';
import { Section, InputGroup, OutputDisplay, Header } from './components/UI';

const academicPrompts = ["What did you learn?", "Any new skills unlocked?", "Brain gainz today?"];
const fitnessPrompts = ["How did you move today?", "Any self-care wins?", "What did you do for your body?"];
const socialPrompts = ["Share a positive interaction!", "Connect with anyone?", "Spread some good vibes?"];
const reflectionPrompts = ["Time to reflect...", "What's on your mind?", "Let's debrief the day."];

const getRandomPrompt = (promptsArray: string[]) => promptsArray[Math.floor(Math.random() * promptsArray.length)];

const initialJournalData: JournalData = {
  date: new Date().toISOString().split('T')[0],
  timeStarted: '09:00',
  timeEnded: '21:00',
  top3Tasks: '',
  academicsEnglishHindi: '',
  academicsMathsScienceSST: '',
  academicsAI: '',
  fitness: '',
  madeSomeoneSmile: '',
  madeSomeoneLaugh: '',
  helpedSomeone: '',
  daantKhaiReasons: '',
  mood: '',
  daySummary: '',
  funnyThing: '',
  reflectionWell: '',
  reflectionZero: '',
  reflectionMistakes: '',
  reflectionDistractions: '',
  reflectionTweak: '',
  tasksCompleted: '',
  focusLevel: 8,
  dayRating: 8,
  productiveHours: '',
  aagamModeNote: '',
};

const App: React.FC = () => {
  const [journalData, setJournalData] = useState<JournalData>(initialJournalData);

  const [output, setOutput] = useState('');
  const [memeImageUrl, setMemeImageUrl] = useState<string | null>(null);
  const [artImageUrl, setArtImageUrl] = useState<string | null>(null);
  const [dailyPoem, setDailyPoem] = useState('');
  const [shortStory, setShortStory] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Initialize prompts once and store them in state
  const [dynamicPrompts] = useState(() => ({
    academics: getRandomPrompt(academicPrompts),
    fitness: getRandomPrompt(fitnessPrompts),
    social: getRandomPrompt(socialPrompts),
    reflection: getRandomPrompt(reflectionPrompts),
  }));

  const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { id, value } = e.target;
    setJournalData(prev => ({ ...prev, [id]: value }));
  }, []);

  const fillWithTestData = () => {
    const testData: JournalData = {
      date: '2024-08-15',
      timeStarted: '08:30',
      timeEnded: '18:00',
      top3Tasks: '1. Finish Q3 report\n2. Plan the new feature sprint\n3. Team meeting at 2 PM',
      academicsEnglishHindi: 'Read two chapters of "Sapiens".',
      academicsMathsScienceSST: 'Reviewed linear algebra concepts for ML model.',
      academicsAI: 'Completed a tutorial on fine-tuning diffusion models.',
      fitness: '30-minute HIIT workout in the morning. Felt great!',
      madeSomeoneSmile: 'Told a cheesy joke that made my colleague smile.',
      madeSomeoneLaugh: 'Shared a funny meme in the team chat, got a lot of laughs.',
      helpedSomeone: 'Helped a junior dev debug a tricky CSS issue.',
      daantKhaiReasons: 'Forgot to take out the trash.\nLeft my wet towel on the bed.',
      mood: 'Productive and a little tired',
      daySummary: 'A super focused day, smashed through my task list but now I need a nap.',
      funnyThing: 'My cat tried to catch the cursor on my screen during a presentation.',
      reflectionWell: 'Managed my time effectively and stayed off social media during work blocks.',
      reflectionZero: 'Almost skipped my workout, but pushed through and did it.',
      reflectionMistakes: 'I should have prepared more for the team meeting.',
      reflectionDistractions: 'Spent too much time on YouTube in the evening.',
      reflectionTweak: 'Tomorrow, I will set a timer for my breaks.',
      tasksCompleted: '7/8',
      focusLevel: 9,
      dayRating: 8,
      productiveHours: '7.5',
      aagamModeNote: 'Overall a solid day. Consistency is key.',
    };
    setJournalData(testData);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    setOutput('');
    setMemeImageUrl(null);
    setArtImageUrl(null);
    setDailyPoem('');
    setShortStory('');

    const results = await Promise.allSettled([
      generateJournalEntry(journalData),
      generateJournalMeme(journalData),
      generateJournalImage(journalData),
      generateDailyPoem(journalData),
      generateShortStory(journalData),
    ]);

    const [textResult, memeResult, artResult, poemResult, storyResult] = results;
    
    let combinedError = '';

    if (textResult.status === 'fulfilled') {
      setOutput(textResult.value);
    } else {
      console.error("Text generation failed:", textResult.reason);
      combinedError += 'Failed to generate journal text. ';
    }

    if (memeResult.status === 'fulfilled') {
      setMemeImageUrl(memeResult.value);
    } else {
      console.error("Meme generation failed:", memeResult.reason);
      combinedError += 'Failed to generate meme image. ';
    }

    if (artResult.status === 'fulfilled') {
      setArtImageUrl(artResult.value);
    } else {
      console.error("Art generation failed:", artResult.reason);
      combinedError += 'Failed to generate art image. ';
    }

    if (poemResult.status === 'fulfilled') {
        setDailyPoem(poemResult.value);
    } else {
        console.error("Poem generation failed:", poemResult.reason);
        combinedError += 'Failed to generate poem. ';
    }
    
    if (storyResult.status === 'fulfilled') {
        setShortStory(storyResult.value);
    } else {
        console.error("Story generation failed:", storyResult.reason);
        combinedError += 'Failed to generate story.';
    }

    if (combinedError) {
      setError(combinedError.trim());
    }

    setIsLoading(false);
  };

  // Checks to make section titles dynamic
  const isAcademicsEmpty = !journalData.academicsEnglishHindi && !journalData.academicsMathsScienceSST && !journalData.academicsAI;
  const isFitnessEmpty = !journalData.fitness;
  const isSocialEmpty = !journalData.madeSomeoneSmile && !journalData.madeSomeoneLaugh && !journalData.helpedSomeone;
  const isReflectionEmpty = !journalData.reflectionWell && !journalData.reflectionZero && !journalData.reflectionMistakes && !journalData.reflectionDistractions && !journalData.reflectionTweak;

  return (
    <div className="min-h-screen bg-gray-950 text-gray-300 font-sans p-4 sm:p-6 lg:p-8 relative">
       <div className="absolute inset-0 -z-10 h-full w-full bg-gray-950 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(120,119,198,0.3),rgba(255,255,255,0))]"></div>
      <div className="max-w-7xl mx-auto">
        <Header />
        <main className="grid grid-cols-1 lg:grid-cols-2 lg:gap-8 mt-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            <Section title="Daily Log">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <InputGroup id="date" label="Date" type="date" value={journalData.date} onChange={handleChange} />
                <InputGroup id="timeStarted" label="Time Started" type="time" value={journalData.timeStarted} onChange={handleChange} />
                <InputGroup id="timeEnded" label="Time Ended" type="time" value={journalData.timeEnded} onChange={handleChange} />
              </div>
            </Section>

            <Section title="Creative Sparks">
              <InputGroup as="textarea" id="daySummary" label="How did your day go in a nutshell?" value={journalData.daySummary} onChange={handleChange} placeholder="e.g., Super productive, but my coffee went cold." />
              <InputGroup as="textarea" id="funnyThing" label="Tell me a funny thing that happened" value={journalData.funnyThing} onChange={handleChange} placeholder="e.g., My cat photobombed a video call." />
            </Section>

            <Section title="Mission Focus">
              <InputGroup as="textarea" id="top3Tasks" label="Top 3 Tasks" value={journalData.top3Tasks} onChange={handleChange} placeholder="List your main goals for the day, each on a new line." />
            </Section>

            <Section title={isAcademicsEmpty ? `Academics / Skill Work (${dynamicPrompts.academics})` : "Academics / Skill Work"}>
              <InputGroup id="academicsEnglishHindi" label="English / Hindi" value={journalData.academicsEnglishHindi} onChange={handleChange} />
              <InputGroup id="academicsMathsScienceSST" label="Maths / Science / SST" value={journalData.academicsMathsScienceSST} onChange={handleChange} />
              <InputGroup id="academicsAI" label="AI / Coding / Tech / Music / Art" value={journalData.academicsAI} onChange={handleChange} />
            </Section>

            <Section title={isFitnessEmpty ? `Fitness / Self-Care (${dynamicPrompts.fitness})` : "Fitness / Self-Care"}>
              <InputGroup as="textarea" id="fitness" label="Details" value={journalData.fitness} onChange={handleChange} placeholder="e.g., Gym session, meditation, reading..." />
            </Section>
            
            <Section title={isSocialEmpty ? `Social / Emotional Wins (${dynamicPrompts.social})` : "Social / Emotional Wins"}>
                <InputGroup id="madeSomeoneSmile" label="Made someone smile" value={journalData.madeSomeoneSmile} onChange={handleChange} />
                <InputGroup id="madeSomeoneLaugh" label="Made someone laugh" value={journalData.madeSomeoneLaugh} onChange={handleChange} />
                <InputGroup id="helpedSomeone" label="Helped/Convinced someone" value={journalData.helpedSomeone} onChange={handleChange} />
                <InputGroup
                    as="textarea"
                    id="daantKhaiReasons"
                    label="Kitni Baar daant khai (Reasons)"
                    value={journalData.daantKhaiReasons}
                    onChange={handleChange}
                    placeholder="List each reason on a new line. The count is automatic."
                />
                <InputGroup id="mood" label="Mood" value={journalData.mood} onChange={handleChange} placeholder="e.g., Feeling great" />
            </Section>

            <Section title={isReflectionEmpty ? `Reflection / Learnings (${dynamicPrompts.reflection})` : "Reflection / Learnings"}>
                <InputGroup as="textarea" id="reflectionWell" label="What went really well today" value={journalData.reflectionWell} onChange={handleChange} />
                <InputGroup as="textarea" id="reflectionZero" label="What almost went to zero but I saved" value={journalData.reflectionZero} onChange={handleChange} />
                <InputGroup as="textarea" id="reflectionMistakes" label="Mistakes / Lessons learned" value={journalData.reflectionMistakes} onChange={handleChange} />
                <InputGroup as="textarea" id="reflectionDistractions" label="Time wasters / Distractions" value={journalData.reflectionDistractions} onChange={handleChange} />
                <InputGroup as="textarea" id="reflectionTweak" label="Tomorrow’s tweak / goal / improvement" value={journalData.reflectionTweak} onChange={handleChange} />
            </Section>

            <Section title="Day Summary / Self Rating">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    <InputGroup id="tasksCompleted" label="Tasks completed" value={journalData.tasksCompleted} onChange={handleChange} placeholder="e.g., 7/8" />
                    <InputGroup id="focusLevel" label="Focus level" type="number" value={String(journalData.focusLevel)} onChange={handleChange} placeholder="1-10" />
                    <InputGroup id="dayRating" label="Overall day rating" type="number" value={String(journalData.dayRating)} onChange={handleChange} placeholder="1-10" />
                    <InputGroup id="productiveHours" label="Productive hours" value={journalData.productiveHours} onChange={handleChange} placeholder="e.g., 6.5" />
                </div>
            </Section>
            
            <Section title="Final Note">
              <InputGroup as="textarea" id="aagamModeNote" label="Note" value={journalData.aagamModeNote} onChange={handleChange} placeholder="Any final thoughts for the day..." />
            </Section>

            <div className="flex flex-col sm:flex-row gap-4 sticky bottom-4 z-10">
              <button
                type="button"
                onClick={fillWithTestData}
                className="flex-shrink-0 border border-gray-600 hover:bg-gray-800 text-gray-300 font-bold py-3 px-4 rounded-lg transition-colors duration-200"
              >
                Fill for Test
              </button>
              <button type="submit" disabled={isLoading} className="flex-1 w-full bg-gray-50 hover:bg-white disabled:bg-gray-800 disabled:text-gray-500 text-gray-900 font-bold py-3 px-4 rounded-lg transition-colors duration-200 shadow-lg shadow-black/20">
                {isLoading ? 'Generating...' : 'Generate Journal Entry'}
              </button>
            </div>
          </form>

          <div className="mt-8 lg:mt-0 lg:sticky lg:top-8 lg:h-[calc(100vh-4rem)]">
            <OutputDisplay output={output} memeImageUrl={memeImageUrl} artImageUrl={artImageUrl} dailyPoem={dailyPoem} shortStory={shortStory} isLoading={isLoading} error={error} />
          </div>
        </main>
      </div>
    </div>
  );
};

export default App;