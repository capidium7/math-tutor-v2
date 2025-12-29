import React, { useMemo, useContext } from 'react';
import { Sparkles, Brain, CheckCircle2, Map as MapIcon, BarChart2, Crown } from 'lucide-react';
import { AuthContext } from '../contexts/AuthContext';
import { ActiveQuestionContext } from '../contexts/ActiveQuestionContext';
import { isFirebaseConfigured } from '../firebase';
import SEO from '../components/SEO';

const HomePage = ({ taxonomy }) => {
    const { user, login } = useContext(AuthContext);
    const { setIsAITutorOpen } = useContext(ActiveQuestionContext);
    const quotes = [
        { text: "Pure mathematics is, in its way, the poetry of logical ideas.", author: "Albert Einstein", image: "https://commons.wikimedia.org/wiki/Special:FilePath/Albert_Einstein_1947.jpg" },
        { text: "Mathematics is the queen of the sciences.", author: "Carl Friedrich Gauss", image: "https://commons.wikimedia.org/wiki/Special:FilePath/Carl_Friedrich_Gauss.jpg" },

        { text: "Mathematics is the music of reason.", author: "James Joseph Sylvester", image: "https://commons.wikimedia.org/wiki/Special:FilePath/James_Joseph_Sylvester.jpg" },
        { text: "If I have seen further it is by standing on the shoulders of Giants.", author: "Isaac Newton", image: "https://commons.wikimedia.org/wiki/Special:FilePath/Portrait_of_Sir_Isaac_Newton_(4670220).jpg" },
        { text: "The book of nature is written in the language of mathematics.", author: "Galileo Galilei", image: "https://commons.wikimedia.org/wiki/Special:FilePath/Justus_Sustermans_-_Portrait_of_Galileo_Galilei,_1636.jpg" },
        { text: "Mathematics is the most beautiful and most powerful creation of the human spirit.", author: "Stefan Banach", image: "https://commons.wikimedia.org/wiki/Special:FilePath/Stefan_Banach.jpg" },
        { text: "In mathematics the art of proposing a question must be held of higher value than solving it.", author: "Georg Cantor", image: "https://commons.wikimedia.org/wiki/Special:FilePath/Georg_Cantor2.jpg" },
        { text: "An equation for me has no meaning unless it expresses a thought of God.", author: "Srinivasa Ramanujan", image: "https://commons.wikimedia.org/wiki/Special:FilePath/Srinivasa_Ramanujan_-_OPC_-_1.jpg" },
        { text: "A mathematician, like a painter or poet, is a maker of patterns.", author: "G. H. Hardy", image: "https://commons.wikimedia.org/wiki/Special:FilePath/Godfrey_Hardy_1890s.jpg" },
        { text: "Number is the ruler of forms and ideas.", author: "Pythagoras", image: "https://commons.wikimedia.org/wiki/Special:FilePath/Sanzio_01_Pythagoras.jpg" },
        { text: "The laws of nature are but the mathematical thoughts of God.", author: "Euclid", image: "https://commons.wikimedia.org/wiki/Special:FilePath/Euclid.jpg" },
        { text: "Mathematics is the art of giving the same name to different things.", author: "Henri Poincaré", image: "https://commons.wikimedia.org/wiki/Special:FilePath/Henri_Poincare.jpg" },
        { text: "Mathematics knows no races or geographic boundaries; for mathematics, the cultural world is one country.", author: "David Hilbert", image: "https://commons.wikimedia.org/wiki/Special:FilePath/David_Hilbert,_1907.jpg" },
        { text: "Mathematics differs from the natural sciences; it does not discover facts, it creates them.", author: "Henri Poincaré", image: "https://commons.wikimedia.org/wiki/Special:FilePath/Henri_Poincare.jpg" },
        { text: "For since the fabric of the universe is most perfect and the work of a most wise Creator, nothing at all takes place in the universe in which some rule of maximum or minimum does not appear.", author: "Leonhard Euler", image: "https://commons.wikimedia.org/wiki/Special:FilePath/Leonhard_Euler.jpg" },
        { text: "Truth is ever to be found in simplicity, and not in the multiplicity and confusion of things.", author: "Isaac Newton", image: "https://commons.wikimedia.org/wiki/Special:FilePath/Portrait_of_Sir_Isaac_Newton_(4670220).jpg" },
        { text: "Nature seems to take advantage of the simple mathematical representations of the symmetry laws.", author: "Yang Chen-Ning", image: "https://commons.wikimedia.org/wiki/Special:FilePath/Chen_Ning_Yang_1957.jpg" }
    ];

    const funFacts = [
        "A pizza with radius 'z' and height 'a' has volume Pi × z × z × a.",
        "If you shuffle a deck of cards properly, it's likely that exact order has never existed before in the history of the universe.",
        "In a group of just 23 people, there's a more than 50% chance that two of them share a birthday.",
        "The number 1 followed by 100 zeros is called a 'googol'. This inspired the name 'Google'.",
        "-40°C is exactly the same temperature as -40°F.",
        "The numbers on opposite sides of a standard die always add up to 7.",
        "The number 2 is the only even prime number.",
        "Some cicadas emerge every 13 or 17 years (prime numbers) to avoid predators' life cycles.",
        "The Romans didn't have a symbol for the number zero.",
        "Sunflower seeds grow in spirals that follow the Fibonacci sequence to pack the most seeds.",
        "Honeybees can calculate angles and distances to communicate food sources.",
        "There are 43 quintillion possible configurations of a Rubik's Cube.",
        "A googolplex is 1 followed by a googol of zeros. It's too big to write down in the observable universe.",
        "If you fold a piece of paper 42 times, it would reach the moon.",
        "The sum of the first N odd numbers is always a perfect square (e.g., 1+3=4, 1+3+5=9).",
        "The equals sign (=) was invented in 1557 by Robert Recorde because 'no two things can be more equal' than parallel lines.",
        "There is no largest prime number.",
        "There are more possible chess games than there are atoms in the observable universe.",
        "A circle has the largest area for a given perimeter.",
        "A sphere has the smallest surface area for a given volume.",
        "Computers use binary (0s and 1s) to process information.",
        "Every number greater than 1 is either a prime or can be uniquely written as a product of primes.",
        "It took over 350 years to prove Fermat's Last Theorem.",
        "In topology, a coffee mug and a donut are considered the same shape because they both have one hole.",
        "If you flip a coin 10 times, the chance of getting all heads is 1 in 1024.",
        "A 'perfect shuffle' returns a deck of cards to its original order after 8 shuffles.",
        "The coastline of Britain is theoretically infinite in length due to its fractal nature (Coastline Paradox).",
        "Dividing by zero is undefined because it leads to contradictions.",
        "Pythagoras didn't actually discover the Pythagorean theorem; it was known by Babylonians earlier.",
        "The square root of -1 is called 'i', an imaginary number.",
        "All snowflakes have 6 sides due to the molecular structure of ice.",
        "Honeycombs are hexagonal because it's the most efficient way to tile a plane.",
        "Pineapples follow Fibonacci sequences in the arrangement of their scales.",
        "There are about 1 million ants for every human on Earth.",
        "There are more stars in the universe than grains of sand on all beaches on Earth.",
        "A teaspoon of water contains about 1.7 sextillion water molecules.",
        "The Earth orbits the Sun at about 67,000 miles per hour.",
        "The symbol for division (÷) is called an obelus.",
        "The word 'hundred' comes from the old Norse term 'hundrath', which actually meant 120.",
        "Zero is the only number that cannot be represented in Roman numerals."
    ];

    const randomQuote = useMemo(() => quotes[Math.floor(Math.random() * quotes.length)], []);
    const randomFact = useMemo(() => funFacts[Math.floor(Math.random() * funFacts.length)], []);

    return (
        <div className="text-center py-12">
            <SEO />
            {/* Sparky Hero Section */}
            <div className="max-w-4xl mx-auto mb-16 animate-fadeIn">
                <div className="relative bg-gradient-to-b from-indigo-50 to-white rounded-3xl p-8 md:p-12 border border-indigo-100 shadow-2xl overflow-hidden">
                    {/* Background Decorations */}
                    <div className="absolute top-0 right-0 -mt-10 -mr-10 w-40 h-40 bg-yellow-300 rounded-full opacity-20 blur-3xl animate-pulse"></div>
                    <div className="absolute bottom-0 left-0 -mb-10 -ml-10 w-40 h-40 bg-indigo-400 rounded-full opacity-20 blur-3xl"></div>

                    <div className="relative z-10">
                        <div className="inline-block p-4 bg-white rounded-full shadow-lg mb-6 ring-4 ring-indigo-50 transform hover:scale-110 transition-transform duration-300 cursor-pointer">
                            <span className="text-6xl">🌟</span>
                        </div>

                        <h1 className="text-5xl md:text-6xl font-extrabold text-slate-900 tracking-tight mb-4 font-heading">
                            Meet <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-violet-600">Sparky</span>
                        </h1>
                        <p className="text-2xl md:text-3xl font-bold text-slate-700 mb-6">
                            Your Math Adventure Buddy! 🗺️✨
                        </p>

                        <p className="text-lg text-slate-600 mb-8 max-w-2xl mx-auto leading-relaxed">
                            I'm here to help you <strong>crack secret codes</strong>, <strong>dodge tricky traps</strong>, and <strong>discover hidden patterns</strong>!
                            <br />Ready to explore the Mathverse together? 🚀
                        </p>

                        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                            <button
                                onClick={() => setIsAITutorOpen(true)}
                                className="px-8 py-4 bg-indigo-600 text-white text-lg font-bold rounded-full shadow-lg hover:bg-indigo-700 hover:shadow-xl hover:scale-105 transition-all duration-200 flex items-center gap-2"
                            >
                                <Sparkles size={24} className="text-yellow-300" />
                                Chat with Sparky Now!
                            </button>
                            {!user && isFirebaseConfigured() && (
                                <button
                                    onClick={() => login('firebase')}
                                    className="px-8 py-4 bg-white text-indigo-600 text-lg font-bold rounded-full shadow-md border border-indigo-100 hover:bg-indigo-50 hover:scale-105 transition-all duration-200"
                                >
                                    Sign In to Save Progress
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Quote Section */}
            <div className="max-w-3xl mx-auto mb-16 animate-fadeIn">
                <blockquote className="text-xl text-slate-600 italic font-serif leading-relaxed relative px-8">
                    <span className="absolute top-0 left-0 text-4xl text-indigo-200">"</span>
                    {randomQuote.text}
                    <span className="absolute bottom-0 right-0 text-4xl text-indigo-200">"</span>
                </blockquote>
                <div className="mt-6 flex items-center justify-center space-x-4">
                    {randomQuote.image && (
                        <img
                            src={randomQuote.image}
                            alt={randomQuote.author}
                            className="w-14 h-14 rounded-full object-cover border-2 border-white shadow-md ring-2 ring-indigo-50"
                        />
                    )}
                    <div className="text-sm font-bold text-indigo-600 uppercase tracking-wider">
                        — {randomQuote.author}
                    </div>
                </div>
            </div>

            {/* Features Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-6xl mx-auto text-left px-4">
                {[
                    { icon: Brain, color: "text-pink-500", title: "Instant Hints", desc: "Sparky gives you clues without giving away the answer!" },
                    { icon: Sparkles, color: "text-yellow-500", title: "Fun Facts", desc: "Discover the hidden math in space, coding, nature, and art!" },
                    { icon: CheckCircle2, color: "text-green-500", title: "Step-by-Step", desc: "Get unstuck with clear, friendly explanations." },
                    { icon: MapIcon, color: "text-blue-500", title: "Divide & Conquer", desc: "Master the exam one topic at a time." },
                    { icon: BarChart2, color: "text-purple-500", title: "Track Progress", desc: "See your math skills grow day by day." },
                    { icon: Crown, color: "text-orange-500", title: "Become a Pro", desc: "Practice makes perfect. Let's go!" },
                ].map((feature, idx) => (
                    <div key={idx} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md hover:border-indigo-100 transition-all duration-200 group">
                        <div className={`w-12 h-12 rounded-xl bg-slate-50 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-200 ${feature.color}`}>
                            <feature.icon size={24} />
                        </div>
                        <h3 className="text-lg font-bold text-slate-900 mb-2">{feature.title}</h3>
                        <p className="text-slate-500 leading-relaxed">{feature.desc}</p>
                    </div>
                ))}
            </div>

            {/* Fun Fact Section */}
            <div className="max-w-2xl mx-auto mt-16 mb-8 transform hover:-rotate-1 transition-transform duration-300">
                <div className="bg-yellow-50 border-l-4 border-yellow-400 p-6 rounded-r-xl text-left shadow-sm">
                    <div className="flex items-start gap-4">
                        <span className="text-3xl">💡</span>
                        <div>
                            <h3 className="font-bold text-yellow-800 uppercase tracking-wider text-xs mb-1">Did you know?</h3>
                            <p className="text-slate-700 font-medium text-lg italic">"{randomFact}"</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default HomePage;
