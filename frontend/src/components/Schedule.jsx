import React, { useState } from 'react';
import { Calendar, Clock, Sparkles } from 'lucide-react';

const DAY_1_SCHEDULE = [
  { time: '08:00 – 09:00', session: 'Registration and breakfast', details: 'ID verification, team check-in, seating in the Multimedia Hall' },
  { time: '09:00 – 09:45', session: 'Inauguration', details: 'Welcome by faculty coordinator, guests and sponsors; introduction to Data Decoders' },
  { time: '09:45 – 10:30', session: 'Briefing', details: 'Rules, tracks, problem statements, judging criteria, tools and platform access' },
  { time: '10:30 – 11:00', session: 'Ideation', details: 'Teams choose a track and finalise their problem statement and plan' },
  { time: '11:00 – 13:00', session: 'Build sprint 1', details: 'Teams build; mentor desk open' },
  { time: '13:00 – 14:00', session: 'Lunch', details: 'Break for participants, faculty and guests' },
  { time: '14:00 – 16:00', session: 'Build sprint 2', details: 'Scheduled mentor check-ins with each team' },
  { time: '16:00 – 16:30', session: 'Snack break', details: 'Refreshments' },
  { time: '16:30 – 17:30', session: 'Mid-point review', details: 'Short progress check for every team; mentors give feedback' },
  { time: '17:30 – 19:30', session: 'Build sprint 3', details: 'Teams build; mentor desk open' },
  { time: '19:30 – 20:30', session: 'Dinner', details: 'Break for participants, faculty and guests' },
  { time: '20:30 – 00:00', session: 'Night build sprint', details: 'Teams build; a mentor and a faculty member on duty' },
  { time: '00:00 – 00:30', session: 'Refreshments break', details: 'Tea, coffee and light snacks' },
  { time: '00:30 – 07:00', session: 'Overnight work and rest', details: 'Teams keep building or rest in designated areas; quiet hours 02:00–06:00' }
];

const DAY_2_SCHEDULE = [
  { time: '07:00 – 08:00', session: 'Freshen up and breakfast', details: 'Attendance check, seating, final reminders' },
  { time: '08:00 – 11:30', session: 'Final build sprint', details: 'Mentor desk open; teams prepare demo and slides' },
  { time: '11:30 – 12:00', session: 'Code freeze and submission', details: 'Teams submit project files, demo and presentation' },
  { time: '12:00 – 13:00', session: 'Lunch', details: 'Break for participants, faculty and guests' },
  { time: '13:00 – 15:00', session: 'Judging round 1', details: 'Judges visit each team for a short demo and Q&A; top teams shortlisted' },
  { time: '15:00 – 16:15', session: 'Finals', details: 'Shortlisted teams present on stage to the full panel and audience' },
  { time: '16:15 – 16:45', session: 'Snack break', details: 'Refreshments while judges finalise scores' },
  { time: '16:45 – 17:45', session: 'Valedictory and prizes', details: 'Results, winner cash prize, trophies and mementos, sponsor recognition' },
  { time: '17:45 – 18:00', session: 'Vote of thanks and close', details: 'Venue cleared and handed back by 06:00 p.m.' }
];

export default function Schedule() {
  const [activeDay, setActiveDay] = useState(1);
  const items = activeDay === 1 ? DAY_1_SCHEDULE : DAY_2_SCHEDULE;

  return (
    <section id="schedule" className="py-20 bg-transparent relative border-t border-slate-200/80">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12 space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-mono font-bold shadow-sm">
            <Calendar className="w-3.5 h-3.5 text-blue-600" />
            <span>2-DAY ON-CAMPUS TIMELINE</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-chakra font-black tracking-tight text-slate-900 uppercase">
            EVENT SCHEDULE
          </h2>
          <p className="text-slate-600 font-mono text-xs sm:text-sm max-w-2xl mx-auto">
            08:00 AM on Day 1 to 06:00 PM on Day 2 at Multimedia Hall, Smt. CHM College (with overnight stay).
          </p>
        </div>

        {/* Day Switcher Tabs */}
        <div className="flex justify-center mb-8">
          <div className="inline-flex p-1.5 rounded-2xl bg-slate-100 border border-slate-200 gap-2">
            <button
              type="button"
              onClick={() => setActiveDay(1)}
              className={`px-6 py-2.5 rounded-xl font-chakra font-bold text-xs sm:text-sm uppercase transition-all cursor-pointer flex items-center gap-2 ${
                activeDay === 1
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Sparkles className="w-4 h-4" />
              <span>Day 1: Kick-off &amp; Build</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveDay(2)}
              className={`px-6 py-2.5 rounded-xl font-chakra font-bold text-xs sm:text-sm uppercase transition-all cursor-pointer flex items-center gap-2 ${
                activeDay === 2
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Clock className="w-4 h-4" />
              <span>Day 2: Judging &amp; Finals</span>
            </button>
          </div>
        </div>

        {/* Schedule List */}
        <div className="bg-white rounded-3xl border border-slate-200/90 shadow-lg overflow-hidden divide-y divide-slate-100">
          {items.map((item, idx) => (
            <div
              key={idx}
              className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-6 hover:bg-slate-50/80 transition-colors"
            >
              <div className="sm:w-40 shrink-0 font-mono text-xs font-bold text-blue-700 bg-blue-50 border border-blue-200 px-3 py-1.5 rounded-xl w-fit">
                {item.time}
              </div>
              <div className="flex-1">
                <h3 className="font-chakra font-bold text-slate-900 text-sm sm:text-base">
                  {item.session}
                </h3>
                <p className="font-mono text-xs text-slate-600 mt-0.5">
                  {item.details}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
