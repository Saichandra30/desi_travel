Desi Travel
Desi Travel is a chatbot-powered travel itinerary planner tailored for Indian destinations, offering dynamic package recommendations and personalized suggestions. Built with Python, Streamlit, and AI integrations, it simplifies trip planning for domestic explorers.

Features
AI-Driven Recommendations: Uses Perplexity AI API for sentiment analysis and real-time travel insights on Indian hotspots.

Interactive Chatbot: Generates customized itineraries with budget options, accommodations, and activities.

Dynamic Packages: Suggests flight, hotel, and tour bundles based on user preferences like duration and interests.

Real Estate Integration: Optional sentiment analysis for relocation or long-stay travel trends in cities like Hyderabad.

User-Friendly UI: Streamlit dashboard for easy input and visualization of plans.

Tech Stack
Frontend: Streamlit for responsive web interface

Backend: Python with Perplexity AI API for NLP and recommendations

Data Handling: Pandas for processing travel data; optional scraping for real-time updates

Deployment: Streamlit Cloud or local hosting

Quick Start
Clone the repository:

text
git clone https://github.com/Saichandra30/desi_travel.git
cd desi_travel
Install dependencies:

text
pip install -r requirements.txt
Set up environment variables (add your Perplexity AI API key):

text
export PERPLEXITY_API_KEY="your_api_key_here"
Run the app:

text
streamlit run app.py
Open http://localhost:8501 in your browser.

Project Structure
text
desi_travel/
├── app.py              # Main Streamlit app
├── chatbot.py          # Core chatbot logic
├── requirements.txt    # Dependencies
├── data/               # Sample datasets (itineraries, sentiments)
└── README.md          # This file
Usage Example
Enter details like "3-day trip to Goa under 20k" in the chatbot. It fetches sentiments from real estate/travel news and suggests packages with maps and costs.​
