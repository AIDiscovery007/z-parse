
import React from 'react';
import { TravelItinerary, DayPlan } from '../types';

interface Props {
  data: Partial<TravelItinerary> | null;
  isLoading: boolean;
}

export const ItineraryDisplay: React.FC<Props> = ({ data, isLoading }) => {
  if (!data || Object.keys(data).length === 0) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-gray-500 border-2 border-dashed border-gray-800 rounded-xl p-8">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 mb-4 opacity-50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0121 18.382V7.618a1 1 0 01-.553-.894L15 7m0 13V7" />
        </svg>
        <p>Waiting for data stream...</p>
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto pr-2 custom-scrollbar">
      {/* Header Section */}
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-xl p-6 mb-6 shadow-lg text-white">
        <h2 className="text-2xl font-bold mb-2">{data.destination || 'Planning...'}</h2>
        <div className="flex flex-wrap gap-4 text-sm opacity-90">
          <Badge icon="⏱️" text={data.duration} />
          <Badge icon="💰" text={data.budget} />
          <Badge icon="👥" text={data.travelers ? `${data.travelers} Travelers` : undefined} />
        </div>
      </div>

      {/* Days Grid */}
      <div className="space-y-6">
        {data.itinerary?.map((day: Partial<DayPlan>, index: number) => (
          day ? (
            <div 
              key={index} 
              className="bg-gray-800 rounded-xl p-5 border border-gray-700 shadow-sm transition-all duration-300 animate-in fade-in slide-in-from-bottom-4"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <div className="flex justify-between items-start mb-4 border-b border-gray-700 pb-3">
                <div>
                  <h3 className="text-lg font-bold text-indigo-400">Day {day.day || index + 1}</h3>
                  <p className="text-gray-400 text-sm">{day.theme}</p>
                </div>
                <span className="text-xs bg-gray-700 text-gray-300 px-2 py-1 rounded">
                  {day.activities?.length || 0} Activities
                </span>
              </div>
              
              <p className="text-gray-300 text-sm mb-4 italic">
                {day.summary}
              </p>

              <div className="space-y-3">
                {day.activities?.map((activity, actIndex) => (
                  activity ? (
                    <div key={actIndex} className="flex gap-3 items-center bg-gray-900/50 p-2 rounded-lg">
                      <div className="text-2xl w-10 text-center">{activity?.icon || '•'}</div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-white truncate">{activity?.description}</p>
                        <div className="flex justify-between text-xs text-gray-500 mt-0.5">
                          <span>{activity?.time}</span>
                          <span>{activity?.location}</span>
                        </div>
                      </div>
                    </div>
                  ) : null
                ))}
              </div>
            </div>
          ) : null
        ))}
        {isLoading && (
          <div className="h-24 bg-gray-800/30 rounded-xl animate-pulse border border-gray-800/50 flex items-center justify-center">
            <span className="text-xs text-gray-500">Receiving more days...</span>
          </div>
        )}
      </div>
    </div>
  );
};

const Badge = ({ icon, text }: { icon: string; text?: string }) => {
  if (!text) return <span className="h-5 w-16 bg-white/20 rounded animate-pulse"></span>;
  return (
    <div className="flex items-center gap-1.5 bg-white/10 px-2.5 py-1 rounded-full backdrop-blur-sm border border-white/10">
      <span>{icon}</span>
      <span>{text}</span>
    </div>
  );
};
