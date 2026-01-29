import { useState, useRef, useEffect } from "react";
import { fetchTradeCalendar } from "../api";

interface DatePickerProps {
  value: string; // YYYY-MM-DD format
  onChange: (date: string) => void;
  placeholder?: string;
  required?: boolean;
  showTradeStatus?: boolean; // 是否显示交易日状态
}

export default function DatePicker({
  value,
  onChange,
  placeholder = "选择日期",
  required = false,
  showTradeStatus = true,
}: DatePickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [viewDate, setViewDate] = useState(() => {
    return value ? new Date(value) : new Date();
  });
  const [tradeDays, setTradeDays] = useState<Set<string>>(new Set());
  const [loadingCalendar, setLoadingCalendar] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // 关闭日历当点击外部
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // 同步 viewDate 当 value 变化
  useEffect(() => {
    if (value) {
      setViewDate(new Date(value));
    }
  }, [value]);

  // 获取当月交易日历
  useEffect(() => {
    if (!isOpen || !showTradeStatus) return;

    const fetchCalendar = async () => {
      setLoadingCalendar(true);
      try {
        const year = viewDate.getFullYear();
        const month = viewDate.getMonth();
        const startDate = `${year}${String(month + 1).padStart(2, "0")}01`;
        const lastDay = new Date(year, month + 1, 0).getDate();
        const endDate = `${year}${String(month + 1).padStart(2, "0")}${lastDay}`;

        const dates = await fetchTradeCalendar(startDate, endDate, "1");
        setTradeDays(new Set(dates));
      } catch (e) {
        console.error("Failed to fetch trade calendar:", e);
      } finally {
        setLoadingCalendar(false);
      }
    };

    fetchCalendar();
  }, [isOpen, viewDate.getFullYear(), viewDate.getMonth(), showTradeStatus]);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const selectedDate = value ? new Date(value) : null;

  // 获取当月的天数
  const getDaysInMonth = (year: number, month: number) => {
    return new Date(year, month + 1, 0).getDate();
  };

  // 获取当月第一天是星期几 (0-6, 0=周日)
  const getFirstDayOfMonth = (year: number, month: number) => {
    return new Date(year, month, 1).getDay();
  };

  // 格式化日期为 YYYY-MM-DD
  const formatDate = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  // 格式化日期为 YYYYMMDD (Tushare格式)
  const formatDateCompact = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}${month}${day}`;
  };

  // 格式化显示日期
  const formatDisplayDate = (dateStr: string) => {
    if (!dateStr) return "";
    const date = new Date(dateStr);
    return `${date.getFullYear()}/${String(date.getMonth() + 1).padStart(2, "0")}/${String(date.getDate()).padStart(2, "0")}`;
  };

  // 判断是否是交易日
  const isTradeDay = (date: Date) => {
    if (tradeDays.size === 0) {
      // 如果没有交易日历数据，使用简单的周末判断
      const day = date.getDay();
      return day !== 0 && day !== 6;
    }
    return tradeDays.has(formatDateCompact(date));
  };

  const handleSelectDate = (day: number) => {
    const newDate = new Date(viewDate.getFullYear(), viewDate.getMonth(), day);
    onChange(formatDate(newDate));
    setIsOpen(false);
  };

  const handlePrevMonth = () => {
    setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 1));
  };

  const handleToday = () => {
    onChange(formatDate(today));
    setViewDate(new Date());
    setIsOpen(false);
  };

  const handleYesterday = () => {
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    onChange(formatDate(yesterday));
    setViewDate(yesterday);
    setIsOpen(false);
  };

  // 上一交易日
  const handleLastTradeDay = () => {
    let date = new Date(today);
    date.setDate(date.getDate() - 1);

    // 最多往前找10天
    for (let i = 0; i < 10; i++) {
      if (isTradeDay(date)) {
        onChange(formatDate(date));
        setViewDate(date);
        setIsOpen(false);
        return;
      }
      date.setDate(date.getDate() - 1);
    }

    // 如果找不到，使用昨天
    handleYesterday();
  };

  // 生成日历格子
  const renderCalendarDays = () => {
    const year = viewDate.getFullYear();
    const month = viewDate.getMonth();
    const daysInMonth = getDaysInMonth(year, month);
    const firstDay = getFirstDayOfMonth(year, month);

    const days: JSX.Element[] = [];

    // 填充空白格子
    for (let i = 0; i < firstDay; i++) {
      days.push(<div key={`empty-${i}`} className="datepicker-day empty" />);
    }

    // 填充日期
    for (let day = 1; day <= daysInMonth; day++) {
      const currentDate = new Date(year, month, day);
      const isToday = currentDate.getTime() === today.getTime();
      const isSelected =
        selectedDate &&
        currentDate.getFullYear() === selectedDate.getFullYear() &&
        currentDate.getMonth() === selectedDate.getMonth() &&
        currentDate.getDate() === selectedDate.getDate();
      const isTrade = showTradeStatus ? isTradeDay(currentDate) : true;
      const isFuture = currentDate > today;

      days.push(
        <button
          key={day}
          type="button"
          onClick={() => handleSelectDate(day)}
          className={`datepicker-day ${isToday ? "today" : ""} ${isSelected ? "selected" : ""} ${!isTrade && !isFuture ? "non-trade" : ""}`}
          title={!isTrade && !isFuture ? "非交易日" : undefined}
        >
          {day}
        </button>
      );
    }

    return days;
  };

  const weekDays = ["日", "一", "二", "三", "四", "五", "六"];
  const months = [
    "1月", "2月", "3月", "4月", "5月", "6月",
    "7月", "8月", "9月", "10月", "11月", "12月"
  ];

  return (
    <div className="datepicker-container" ref={containerRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="datepicker-input"
      >
        <span className={value ? "" : "placeholder"}>
          {value ? formatDisplayDate(value) : placeholder}
        </span>
        <svg className="datepicker-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
          <rect x="3" y="4" width="18" height="18" rx="2" strokeWidth="2" />
          <line x1="16" y1="2" x2="16" y2="6" strokeWidth="2" />
          <line x1="8" y1="2" x2="8" y2="6" strokeWidth="2" />
          <line x1="3" y1="10" x2="21" y2="10" strokeWidth="2" />
        </svg>
      </button>

      {isOpen && (
        <div className="datepicker-dropdown">
          {/* Quick Actions */}
          <div className="datepicker-quick-actions">
            <button type="button" onClick={handleToday}>今天</button>
            <button type="button" onClick={handleLastTradeDay}>上一交易日</button>
          </div>

          {/* Header */}
          <div className="datepicker-header">
            <button type="button" onClick={handlePrevMonth} className="datepicker-nav">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="15 18 9 12 15 6" />
              </svg>
            </button>
            <span className="datepicker-title">
              {viewDate.getFullYear()}年 {months[viewDate.getMonth()]}
              {loadingCalendar && <span className="datepicker-loading" />}
            </span>
            <button type="button" onClick={handleNextMonth} className="datepicker-nav">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="9 18 15 12 9 6" />
              </svg>
            </button>
          </div>

          {/* Weekday Headers */}
          <div className="datepicker-weekdays">
            {weekDays.map((day, idx) => (
              <div
                key={day}
                className={`datepicker-weekday ${idx === 0 || idx === 6 ? "weekend" : ""}`}
              >
                {day}
              </div>
            ))}
          </div>

          {/* Calendar Grid */}
          <div className="datepicker-grid">
            {renderCalendarDays()}
          </div>

          {/* Legend */}
          {showTradeStatus && (
            <div className="datepicker-legend">
              <span className="legend-item">
                <span className="legend-dot trade" />
                交易日
              </span>
              <span className="legend-item">
                <span className="legend-dot non-trade" />
                休市
              </span>
            </div>
          )}
        </div>
      )}

      {/* Hidden input for form validation */}
      {required && (
        <input
          type="hidden"
          value={value}
          required
        />
      )}
    </div>
  );
}
