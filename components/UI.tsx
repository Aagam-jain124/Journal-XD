import React, { useState, useEffect } from 'react';

// Header Component
export const Header: React.FC = () => (
  <header className="text-center max-w-4xl mx-auto py-12">
    <h1 className="text-4xl sm:text-6xl font-bold text-gray-50 tracking-tighter">
      Never Go To Zero <span className="text-gray-500">| Journal</span>
    </h1>
    <p className="mt-4 text-lg text-gray-400">
      AI-powered assistant to craft clean, aesthetic, and well-formatted journal entries for a seamless user experience.
    </p>
  </header>
);

// Section Component
interface SectionProps {
  title: string;
  children: React.ReactNode;
}

export const Section: React.FC<SectionProps> = ({ title, children }) => (
  <section className="bg-black/20 p-6 rounded-xl border border-gray-800 shadow-2xl shadow-black/20 backdrop-blur-sm">
    <h2 className="text-xl font-bold text-gray-200 mb-4">
      {title}
    </h2>
    <div className="space-y-4">
      {children}
    </div>
  </section>
);

// InputGroup Component
type InputProps = React.InputHTMLAttributes<HTMLInputElement> & {
  as?: 'input';
  id: string;
  label: string;
};

type TextareaProps = React.TextareaHTMLAttributes<HTMLTextAreaElement> & {
  as: 'textarea';
  id: string;
  label: string;
};

type InputGroupProps = InputProps | TextareaProps;

export const InputGroup: React.FC<InputGroupProps> = (props) => {
  const { id, label, ...rest } = props;
  const commonClasses = "w-full px-3 py-2 border border-gray-700 bg-gray-900 text-gray-200 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-gray-500 focus:border-gray-500 transition-colors";
  
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-gray-400 mb-1">
        {label}
      </label>
      {props.as === 'textarea' ? (
        <textarea id={id} className={`${commonClasses} min-h-[80px]`} {...(rest as React.TextareaHTMLAttributes<HTMLTextAreaElement>)} />
      ) : (
        <input id={id} className={commonClasses} {...(rest as React.InputHTMLAttributes<HTMLInputElement>)} />
      )}
    </div>
  );
};


// OutputDisplay Component
interface OutputDisplayProps {
  output: string;
  memeImageUrl: string | null;
  artImageUrl: string | null;
  dailyPoem: string;
  shortStory: string;
  isLoading: boolean;
  error: string | null;
}

type Tab = 'journal' | 'art' | 'meme' | 'poem' | 'story';

const CopyButton: React.FC<{ content: string, onCopy: () => void, isCopied: boolean }> = ({ content, onCopy, isCopied }) => {
  if (!content) return null;

  return (
    <button
      onClick={onCopy}
      className="absolute top-0 right-0 mt-[-8px] mr-[-8px] bg-gray-700 hover:bg-gray-600 text-gray-200 text-xs font-bold py-1 px-3 rounded-md transition-colors z-10 flex items-center"
      title="Copy to Clipboard"
    >
      {isCopied ? (
        <>
          <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
          Copied!
        </>
      ) : (
        <>
          <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
          </svg>
          Copy
        </>
      )}
    </button>
  );
};


export const OutputDisplay: React.FC<OutputDisplayProps> = ({ output, memeImageUrl, artImageUrl, dailyPoem, shortStory, isLoading, error }) => {
  
  const [activeTab, setActiveTab] = useState<Tab>('journal');
  const [copyStatus, setCopyStatus] = useState<{ [key in Tab]?: 'idle' | 'copied' }>({});

  useEffect(() => {
    if (!isLoading) {
      if (output) setActiveTab('journal');
      else if (artImageUrl) setActiveTab('art');
      else if (memeImageUrl) setActiveTab('meme');
      else if (dailyPoem) setActiveTab('poem');
      else if (shortStory) setActiveTab('story');
      else setActiveTab('journal');
    }
  }, [isLoading, output, memeImageUrl, artImageUrl, dailyPoem, shortStory]);

  const copyToClipboard = (content: string, tab: Tab) => {
    if (content) {
      navigator.clipboard.writeText(content)
        .then(() => {
          setCopyStatus(prev => ({ ...prev, [tab]: 'copied' }));
          setTimeout(() => setCopyStatus(prev => ({ ...prev, [tab]: 'idle' })), 2000);
        })
        .catch(err => {
            console.error('Failed to copy text: ', err)
            alert(`Failed to copy ${tab}.`);
        });
    }
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'journal':
        return output ? (
          <div className="relative">
            <CopyButton content={output} onCopy={() => copyToClipboard(output, 'journal')} isCopied={copyStatus['journal'] === 'copied'} />
            <pre className="whitespace-pre-wrap font-sans text-sm text-gray-300 leading-relaxed">{output}</pre>
          </div>
        ) : null;
      case 'poem':
        return dailyPoem ? (
          <div className="relative">
            <CopyButton content={dailyPoem} onCopy={() => copyToClipboard(dailyPoem, 'poem')} isCopied={copyStatus['poem'] === 'copied'} />
            <pre className="whitespace-pre-wrap font-sans text-sm text-gray-300 leading-relaxed">{dailyPoem}</pre>
          </div>
        ) : null;
      case 'story':
        return shortStory ? (
          <div className="relative">
            <CopyButton content={shortStory} onCopy={() => copyToClipboard(shortStory, 'story')} isCopied={copyStatus['story'] === 'copied'} />
            <pre className="whitespace-pre-wrap font-sans text-sm text-gray-300 leading-relaxed">{shortStory}</pre>
          </div>
        ) : null;
      case 'meme':
        return memeImageUrl ? (
            <div className="flex justify-center items-center h-full">
                <img src={memeImageUrl} alt="Generated Meme" className="max-h-full max-w-full object-contain rounded-lg shadow-md border border-gray-700" />
            </div>
        ) : null;
      case 'art':
        return artImageUrl ? (
            <div className="flex justify-center items-center h-full">
                <img src={artImageUrl} alt="Generated Art" className="max-h-full max-w-full object-contain rounded-lg shadow-md border border-gray-700" />
            </div>
        ) : null;
      default:
        return null;
    }
  };

  return (
    <div className="bg-black/20 p-6 rounded-xl border border-gray-800 shadow-2xl shadow-black/20 backdrop-blur-sm h-full flex flex-col">
      <div className="flex items-center justify-between mb-4 border-b border-gray-800 pb-3 flex-wrap gap-2">
        <h2 className="text-xl font-bold text-gray-200">Generated Output</h2>
        <div className="flex space-x-1 bg-gray-900/80 p-1 rounded-lg">
            <button 
                onClick={() => setActiveTab('journal')} 
                disabled={!output && !isLoading}
                className={`px-3 py-1 text-sm font-semibold rounded-md transition-colors ${activeTab === 'journal' ? 'bg-gray-700 text-white' : 'text-gray-400 hover:bg-gray-800'} disabled:text-gray-600 disabled:hover:bg-transparent`}
            >
                Journal
            </button>
            <button 
                onClick={() => setActiveTab('art')} 
                disabled={!artImageUrl && !isLoading}
                className={`px-3 py-1 text-sm font-semibold rounded-md transition-colors ${activeTab === 'art' ? 'bg-gray-700 text-white' : 'text-gray-400 hover:bg-gray-800'} disabled:text-gray-600 disabled:hover:bg-transparent`}
            >
                Art
            </button>
            <button 
                onClick={() => setActiveTab('meme')} 
                disabled={!memeImageUrl && !isLoading}
                className={`px-3 py-1 text-sm font-semibold rounded-md transition-colors ${activeTab === 'meme' ? 'bg-gray-700 text-white' : 'text-gray-400 hover:bg-gray-800'} disabled:text-gray-600 disabled:hover:bg-transparent`}
            >
                Meme
            </button>
             <button 
                onClick={() => setActiveTab('poem')} 
                disabled={!dailyPoem && !isLoading}
                className={`px-3 py-1 text-sm font-semibold rounded-md transition-colors ${activeTab === 'poem' ? 'bg-gray-700 text-white' : 'text-gray-400 hover:bg-gray-800'} disabled:text-gray-600 disabled:hover:bg-transparent`}
            >
                Poem
            </button>
             <button 
                onClick={() => setActiveTab('story')} 
                disabled={!shortStory && !isLoading}
                className={`px-3 py-1 text-sm font-semibold rounded-md transition-colors ${activeTab === 'story' ? 'bg-gray-700 text-white' : 'text-gray-400 hover:bg-gray-800'} disabled:text-gray-600 disabled:hover:bg-transparent`}
            >
                Story
            </button>
        </div>
      </div>
      <div className="flex-grow bg-gray-900/50 border border-gray-800 rounded-lg p-4 overflow-y-auto relative min-h-[300px]">
        {isLoading && (
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm flex flex-col items-center justify-center z-20 rounded-lg text-center p-4">
            <div className="text-6xl animate-bounce">
              <span>&#129456;</span>
            </div>
            <p className="mt-4 text-gray-200 font-semibold text-lg">Capybara is contemplating your day...</p>
            <p className="text-gray-400 text-sm">Brewing up the perfect journal entry, poem, story, and more!</p>
          </div>
        )}
        {error && (
          <div className="text-red-300 bg-red-900/50 border border-red-800 p-4 rounded-md">
            <h3 className="font-bold">Oops! Something went wrong.</h3>
            <p>{error}</p>
          </div>
        )}
        {!isLoading && !error && !output && !memeImageUrl && !artImageUrl && !dailyPoem && !shortStory && (
          <div className="text-center text-gray-500 h-full flex flex-col justify-center items-center p-4">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 text-gray-600 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <p className="text-lg font-medium">Your journal, poem, story, art, and meme will appear here.</p>
            <p className="text-sm">Fill out the form and click "Generate" to see the magic happen!</p>
          </div>
        )}
        
        {!isLoading && !error && (renderContent())}
      </div>
    </div>
  );
};