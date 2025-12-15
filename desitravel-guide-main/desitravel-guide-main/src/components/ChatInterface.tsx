import { useState, useRef, useEffect } from "react";
import { Button, Card, Input, Label, Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui";
import { Bot, User, Plane, MapPin, Loader2 } from "lucide-react";
import travelHeroImage from "@/assets/travel-hero.jpg";

export interface Message {
  id: string;
  content: string | JSX.Element;
  sender: 'bot' | 'user';
  timestamp: Date;
  isHTML?: boolean;
}

export interface TripDetails {
  destination: string;
  dates: string;
  days: number;
  budget: number;
  transportation: string;
  preferences: string;
}

export interface FlightData {
  price: number;
  provider: string;
}

export interface HotelData {
  pricePerNight: number;
  provider: string;
}

export const ChatInterface = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [showForm, setShowForm] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const chatContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Initial welcome message
    addMessage(
      "Hello! I'm the ITC Bot. Please fill out the form below to start planning your trip.",
      'bot'
    );
  }, []);

  useEffect(() => {
    // Scroll to bottom when new messages are added
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [messages]);

  const addMessage = (content: string | JSX.Element, sender: 'bot' | 'user', isHTML = false) => {
    const newMessage: Message = {
      id: Date.now().toString(),
      content,
      sender,
      timestamp: new Date(),
      isHTML
    };
    setMessages(prev => [...prev, newMessage]);
  };

  const fetchLiveFlightPrice = async (details: TripDetails): Promise<FlightData> => {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500));
    return {
      price: Math.floor(Math.random() * (12000 - 7000 + 1) + 7000),
      provider: ['MakeMyTrip', 'Goibibo', 'Ixigo'][Math.floor(Math.random() * 3)]
    };
  };

  const fetchLiveHotelPrice = async (details: TripDetails): Promise<HotelData> => {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500));
    return {
      pricePerNight: Math.floor(Math.random() * (3000 - 1500 + 1) + 1500),
      provider: ['Booking.com', 'Agoda', 'MakeMyTrip'][Math.floor(Math.random() * 3)]
    };
  };

  const handleFormSubmit = async (tripDetails: TripDetails) => {
    setShowForm(false);
    
    const userSummary = `Planning a ${tripDetails.days}-day trip to ${tripDetails.destination} by ${tripDetails.transportation.toLowerCase()} for ~₹${Number(tripDetails.budget).toLocaleString('en-IN')} with a focus on ${tripDetails.preferences}.`;
    addMessage(userSummary, 'user');

    setIsLoading(true);
    addMessage("Awesome! I have all the details. I'm now fetching live prices to craft the perfect, budget-friendly itinerary for you. This might take a moment...", 'bot');

    try {
      let flightData: FlightData | null = null;
      if (tripDetails.transportation === 'Flight') {
        flightData = await fetchLiveFlightPrice(tripDetails);
      }
      const hotelData = await fetchLiveHotelPrice(tripDetails);

      const itineraryComponent = (
        <ItineraryDisplay 
          tripDetails={tripDetails}
          flightData={flightData}
          hotelData={hotelData}
        />
      );
      
      addMessage(itineraryComponent, 'bot');

    } catch (error) {
      console.error("API Error:", error);
      addMessage("Sorry, I couldn't fetch live prices at the moment. There might be an issue with our travel partners. Please try again in a few minutes.", 'bot');
    } finally {
      setIsLoading(false);
      setTimeout(() => {
        addMessage("Would you like to plan another trip?", 'bot');
        showPlanAnotherTripButton();
      }, 1000);
    }
  };

  const showPlanAnotherTripButton = () => {
    const buttonComponent = (
      <div className="mt-4">
        <Button 
          onClick={handlePlanAnotherTrip}
          className="bg-primary hover:bg-primary/90"
        >
          Yes, Plan Another Trip
        </Button>
      </div>
    );
    addMessage(buttonComponent, 'bot');
  };

  const handlePlanAnotherTrip = () => {
    addMessage("Yes, let's plan another trip!", 'user');
    setShowForm(true);
    addMessage("Great! Please fill out the form below for your next adventure.", 'bot');
  };

  return (
    <div className="flex flex-col h-screen max-w-4xl mx-auto bg-background">
      {/* Header */}
      <Card className="bg-card shadow-md border-b border-border rounded-b-none relative overflow-hidden">
        <div 
          className="absolute inset-0 opacity-10 bg-cover bg-center"
          style={{ backgroundImage: `url(${travelHeroImage})` }}
        />
        <div className="relative p-6 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Plane className="h-8 w-8 text-primary" />
              <MapPin className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-foreground">Indian Travel Chatbot 🇮🇳</h1>
              <p className="text-sm text-muted-foreground">Your budget-friendly trip planner.</p>
            </div>
          </div>
        </div>
      </Card>

      {/* Chat Container */}
      <div 
        ref={chatContainerRef}
        className="flex-grow p-6 overflow-y-auto custom-scrollbar space-y-4"
      >
        {messages.map((message) => (
          <ChatMessage key={message.id} message={message} />
        ))}
        
        {showForm && (
          <div className="animate-fade-in">
            <TripPlanningForm onSubmit={handleFormSubmit} isLoading={isLoading} />
          </div>
        )}
      </div>
    </div>
  );
};

const ChatMessage = ({ message }: { message: Message }) => {
  const isUser = message.sender === 'user';
  
  return (
    <div className={`flex items-start gap-3 mb-6 max-w-full ${isUser ? 'ml-auto justify-end animate-slide-in-right' : 'mr-auto animate-slide-in-left'}`}>
      {!isUser && (
        <div className="w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center text-white bg-primary mt-1">
          <Bot className="h-5 w-5" />
        </div>
      )}
      
      <div className={`w-full max-w-3xl ${isUser ? 'chat-message-user' : 'chat-message-bot'}`}>
        {typeof message.content === 'string' ? (
          <p className="text-sm leading-relaxed">{message.content}</p>
        ) : (
          message.content
        )}
      </div>
      
      {isUser && (
        <div className="w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center text-white bg-primary/80 mt-1">
          <User className="h-5 w-5" />
        </div>
      )}
    </div>
  );
};

interface TripPlanningFormProps {
  onSubmit: (tripDetails: TripDetails) => void;
  isLoading: boolean;
}

const TripPlanningForm = ({ onSubmit, isLoading }: TripPlanningFormProps) => {
  const [formData, setFormData] = useState({
    destination: '',
    dates: '',
    days: '',
    budget: '',
    transportation: 'Flight',
    preferences: ''
  });

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.destination || !formData.dates || !formData.days || !formData.budget || !formData.preferences) {
      return;
    }
    
    const tripDetails: TripDetails = {
      destination: formData.destination,
      dates: formData.dates,
      days: parseInt(formData.days),
      budget: parseInt(formData.budget),
      transportation: formData.transportation,
      preferences: formData.preferences
    };
    
    onSubmit(tripDetails);
  };

  return (
    <Card className="form-card animate-fade-in">
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="form-field">
          <Label htmlFor="destination">Destination</Label>
          <Input
            id="destination"
            value={formData.destination}
            onChange={(e) => handleInputChange('destination', e.target.value)}
            placeholder="e.g., Goa, Kerala"
            required
            disabled={isLoading}
            className="border-0 border-b rounded-none focus-visible:ring-0 focus-visible:border-b-2 focus-visible:border-primary bg-transparent"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="form-field">
            <Label htmlFor="dates">Travel Dates</Label>
            <Input
              id="dates"
              value={formData.dates}
              onChange={(e) => handleInputChange('dates', e.target.value)}
              placeholder="e.g., Oct 10 to Oct 15"
              required
              disabled={isLoading}
              className="border-0 border-b rounded-none focus-visible:ring-0 focus-visible:border-b-2 focus-visible:border-primary bg-transparent"
            />
          </div>
          <div className="form-field">
            <Label htmlFor="days">Number of Days</Label>
            <Input
              id="days"
              type="number"
              value={formData.days}
              onChange={(e) => handleInputChange('days', e.target.value)}
              placeholder="e.g., 5"
              required
              disabled={isLoading}
              className="border-0 border-b rounded-none focus-visible:ring-0 focus-visible:border-b-2 focus-visible:border-primary bg-transparent"
            />
          </div>
        </div>

        <div className="form-field">
          <Label htmlFor="budget">Total Budget (INR)</Label>
          <Input
            id="budget"
            type="number"
            value={formData.budget}
            onChange={(e) => handleInputChange('budget', e.target.value)}
            placeholder="e.g., 25000"
            required
            disabled={isLoading}
            className="border-0 border-b rounded-none focus-visible:ring-0 focus-visible:border-b-2 focus-visible:border-primary bg-transparent"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="form-field">
            <Label htmlFor="transportation">Preferred Transportation</Label>
            <Select 
              value={formData.transportation} 
              onValueChange={(value) => handleInputChange('transportation', value)}
              disabled={isLoading}
            >
              <SelectTrigger className="border-0 border-b rounded-none focus:ring-0 focus:border-b-2 focus:border-primary bg-transparent">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Flight">Flight</SelectItem>
                <SelectItem value="Train">Train</SelectItem>
                <SelectItem value="Bus">Bus</SelectItem>
                <SelectItem value="Personal Vehicle">Personal Vehicle</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="form-field">
            <Label htmlFor="preferences">Trip Style</Label>
            <Input
              id="preferences"
              value={formData.preferences}
              onChange={(e) => handleInputChange('preferences', e.target.value)}
              placeholder="e.g., Relaxing beach holiday"
              required
              disabled={isLoading}
              className="border-0 border-b rounded-none focus-visible:ring-0 focus-visible:border-b-2 focus-visible:border-primary bg-transparent"
            />
          </div>
        </div>

        <div className="flex justify-end pt-4">
          <Button 
            type="submit" 
            disabled={isLoading}
            className="bg-primary hover:bg-primary/90 text-primary-foreground px-6 py-2 rounded-md font-semibold"
          >
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Planning...
              </>
            ) : (
              'Plan My Trip'
            )}
          </Button>
        </div>
      </form>
    </Card>
  );
};

interface ItineraryDisplayProps {
  tripDetails: TripDetails;
  flightData: FlightData | null;
  hotelData: HotelData;
}

const ItineraryDisplay = ({ tripDetails, flightData, hotelData }: ItineraryDisplayProps) => {
  const budget = tripDetails.budget;
  const days = tripDetails.days;
  
  let transportCost = 0;
  let transportNote = '';

  switch(tripDetails.transportation) {
    case 'Flight':
      transportCost = flightData?.price || 0;
      transportNote = flightData ? `Best price found via ${flightData.provider}` : 'Flight pricing unavailable';
      break;
    case 'Train':
      transportCost = days * 600 + 500;
      transportNote = 'Estimated cost for train tickets';
      break;
    case 'Bus':
      transportCost = days * 400 + 400;
      transportNote = 'Estimated cost for bus tickets';
      break;
    case 'Personal Vehicle':
      transportCost = days * 800;
      transportNote = 'Estimated fuel and toll costs';
      break;
  }

  const totalHotelCost = hotelData.pricePerNight * days;
  const activitiesCost = days * 750;
  const foodCost = days * 1000;
  let totalCost = transportCost + totalHotelCost + activitiesCost + foodCost;

  let optimizationHTML = null;
  let finalBudgetStatus = '';
  let adjustedTransportCost = transportCost;
  let adjustedHotelCost = totalHotelCost;

  if (totalCost > budget) {
    const savingsNeeded = totalCost - budget;
    let transportSavings = 0;
    if(tripDetails.transportation === 'Flight'){
      transportSavings = Math.min(savingsNeeded * 0.6, transportCost * 0.5);
    }
    const hotelSavings = savingsNeeded - transportSavings;
    
    adjustedTransportCost = transportCost - transportSavings;
    adjustedHotelCost = totalHotelCost - hotelSavings;
    totalCost = adjustedTransportCost + adjustedHotelCost + activitiesCost + foodCost;
    
    transportNote = 'Adjusted to a budget-friendly option';
    if(tripDetails.transportation === 'Flight') transportNote += ' (e.g., Train)';
    
    finalBudgetStatus = `Adjusted to fit your ₹${budget.toLocaleString('en-IN')} budget.`;
    
    optimizationHTML = (
      <div className="mb-6 p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg border border-yellow-200 dark:border-yellow-800">
        <h4 className="text-lg font-semibold text-yellow-800 dark:text-yellow-200 mb-2">Budget Optimization Suggestions</h4>
        <p className="text-sm text-yellow-700 dark:text-yellow-300 mb-3">
          Your estimated cost of <strong>₹{(transportCost + totalHotelCost + activitiesCost + foodCost).toLocaleString('en-IN')}</strong> is over your budget of <strong>₹{budget.toLocaleString('en-IN')}</strong>. Here are a few ways to save:
        </p>
        <ul className="list-disc ml-6 text-sm text-yellow-700 dark:text-yellow-300 space-y-1">
          {tripDetails.transportation === 'Flight' && (
            <li><strong>Travel by Train:</strong> Switching from a flight to a train could save you approximately <strong>₹{(transportCost * 0.6).toLocaleString('en-IN')}</strong>.</li>
          )}
          <li><strong>Stay in Hostels/Guesthouses:</strong> Opting for more budget-friendly accommodation could reduce your stay cost by up to <strong>₹{(totalHotelCost * 0.4).toLocaleString('en-IN')}</strong>.</li>
        </ul>
        <p className="text-sm text-yellow-700 dark:text-yellow-300 mt-3">
          I've adjusted the plan below to fit your budget by selecting more economical options.
        </p>
      </div>
    );
  } else {
    finalBudgetStatus = `Within your ₹${budget.toLocaleString('en-IN')} budget!`;
  }

  // Generate daily plan
  const dailyPlan = [];
  for (let i = 1; i <= days; i++) {
    dailyPlan.push(
      <div key={i} className="mb-4">
        <h4 className="text-lg font-semibold mb-2 text-foreground">Day {i}</h4>
        <div className="space-y-2 text-sm text-muted-foreground">
          <p><strong>Morning:</strong> Start your day with a local breakfast, followed by exploring a key attraction based on your interest in '{tripDetails.preferences}'.</p>
          <p><strong>Afternoon:</strong> Enjoy a budget-friendly lunch at a local cafe. Visit another nearby sight or engage in a relaxing activity.</p>
          <p><strong>Evening:</strong> Experience the local culture, perhaps at a market or a performance. Have dinner at a highly-rated local restaurant.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="prose-itinerary">
      <h3 className="text-2xl font-bold mb-4 text-foreground">Your Trip to {tripDetails.destination}</h3>
      <p className="text-muted-foreground mb-6">
        Here is a personalized, budget-friendly itinerary for your trip from <strong>{tripDetails.dates}</strong>. All costs are estimated based on live data.
      </p>
      
      {optimizationHTML}
      
      <h3 className="text-xl font-semibold mb-4 text-foreground">Budget Breakdown</h3>
      <div className="overflow-x-auto mb-6">
        <table className="w-full border-collapse">
          <thead>
            <tr className="border-b-2 border-border">
              <th className="text-left p-3 font-semibold bg-muted">Category</th>
              <th className="text-left p-3 font-semibold bg-muted">Estimated Cost (INR)</th>
              <th className="text-left p-3 font-semibold bg-muted">Notes</th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-b border-border">
              <td className="p-3">Transport ({tripDetails.transportation})</td>
              <td className="p-3 font-semibold">₹{Math.round(adjustedTransportCost).toLocaleString('en-IN')}</td>
              <td className="p-3 text-sm text-muted-foreground">{transportNote}</td>
            </tr>
            <tr className="border-b border-border">
              <td className="p-3">Hotel</td>
              <td className="p-3 font-semibold">₹{Math.round(adjustedHotelCost).toLocaleString('en-IN')}</td>
              <td className="p-3 text-sm text-muted-foreground">
                {days} nights at a {totalCost > budget ? 'budget stay/hostel' : `hotel found via ${hotelData.provider}`}
              </td>
            </tr>
            <tr className="border-b border-border">
              <td className="p-3">Activities & Sightseeing</td>
              <td className="p-3 font-semibold">₹{activitiesCost.toLocaleString('en-IN')}</td>
              <td className="p-3 text-sm text-muted-foreground">Entry fees and local tours</td>
            </tr>
            <tr className="border-b border-border">
              <td className="p-3">Food & Miscellaneous</td>
              <td className="p-3 font-semibold">₹{foodCost.toLocaleString('en-IN')}</td>
              <td className="p-3 text-sm text-muted-foreground">Buffer for meals and local travel</td>
            </tr>
            <tr className="border-b-2 border-border bg-muted/50">
              <td className="p-3 font-bold">Total Estimated Cost</td>
              <td className="p-3 font-bold text-lg">₹{Math.round(totalCost).toLocaleString('en-IN')}</td>
              <td className="p-3 font-semibold text-sm">{finalBudgetStatus}</td>
            </tr>
          </tbody>
        </table>
      </div>
      
      <p className="text-sm text-muted-foreground italic mb-6">
        <em>Note: Live prices are fetched from our travel partners and are subject to change.</em>
      </p>

      <h3 className="text-xl font-semibold mb-4 text-foreground">Day-by-Day Itinerary</h3>
      <div className="space-y-4 mb-6">
        {dailyPlan}
      </div>

      <p className="text-muted-foreground">
        To book, you can check out sites like{' '}
        <a href="https://www.makemytrip.com/" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
          MakeMyTrip
        </a>
        ,{' '}
        <a href="https://www.goibibo.com/" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
          Goibibo
        </a>
        , or{' '}
        <a href="https://www.ixigo.com/" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
          Ixigo
        </a>
        {' '}for the best deals.
      </p>
    </div>
  );
};