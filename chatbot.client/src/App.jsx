import { useEffect, useState } from "react";
import "./App.css";
import ChatBot from "./ChatBot.jsx";
import LandingPage from "./LandingPage.jsx"; 

function App() {
    const [showLanding, setShowLanding] = useState(true);

    useEffect(() => {
        const t = setTimeout(() => setShowLanding(false), 5000); 
        return () => clearTimeout(t);
    }, []);

    return (
        <div className="App">
            <header className="App-header">
                <h1>.NET Chatbot</h1>

                {showLanding ? <LandingPage /> : <ChatBot />}
            </header>
        </div>
    );
}

export default App;