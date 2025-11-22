import { useState } from 'react';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';
import { useContentStore } from '../../store/useStore';

export default function ContentCalendar({ onDateSelect }) {
  const [value, setValue] = useState(new Date());
  const { contents } = useContentStore();

  const hasContent = (date) => {
    return contents.some((content) => {
      const contentDate = new Date(content.date);
      return (
        contentDate.getDate() === date.getDate() &&
        contentDate.getMonth() === date.getMonth() &&
        contentDate.getFullYear() === date.getFullYear()
      );
    });
  };

  const tileClassName = ({ date, view }) => {
    if (view === 'month') {
      if (hasContent(date)) {
        return 'has-content';
      }
    }
    return null;
  };

  const handleDateChange = (newDate) => {
    setValue(newDate);
    onDateSelect(newDate);
  };

  return (
    <div className="card">
      <h2 className="text-lg font-semibold text-gray-900 mb-4">
        Calendario de Contenido
      </h2>
      <style>{`
        .has-content {
          background: #0ea5e9 !important;
          color: white !important;
          border-radius: 6px;
        }
        .react-calendar {
          width: 100%;
          border: none;
          font-family: inherit;
        }
        .react-calendar__tile {
          padding: 0.75em 0.5em;
        }
        .react-calendar__tile--active {
          background: #0284c7;
          color: white;
        }
        .react-calendar__tile--now {
          background: #e0f2fe;
        }
        .react-calendar__tile:hover {
          background: #bae6fd;
        }
      `}</style>
      <Calendar
        onChange={handleDateChange}
        value={value}
        tileClassName={tileClassName}
        locale="es-ES"
      />
    </div>
  );
}
