import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Check, Menu, Plus, Trash2, X, Activity } from 'lucide-react';

const STORAGE_KEY = 'day25_multihabit_v1';

const App = () => {
  // --- 1. データ管理ロジック ---
  
  // 初期データの読み込み or 作成
  const [habits, setHabits] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      return JSON.parse(saved);
    }
    // 初回起動時のデフォルトデータ
    return [
      { id: '1', name: '筋トレ', completed: [] },
      { id: '2', name: '読書', completed: [] },
    ];
  });

  // 現在選択中の習慣ID
  const [activeHabitId, setActiveHabitId] = useState(() => habits[0]?.id || null);
  
  // 表示中の年月
  const [currentDate, setCurrentDate] = useState(new Date());
  
  // サイドバーの開閉状態
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // データの自動保存
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(habits));
  }, [habits]);

  // 現在アクティブな習慣データを取得
  const activeHabit = habits.find(h => h.id === activeHabitId) || habits[0];

  // --- 2. 操作関数 ---

  // 習慣の追加
  const addHabit = () => {
    const newHabit = {
      id: Date.now().toString(), // 簡易的なID生成
      name: '新しい習慣',
      completed: []
    };
    setHabits([...habits, newHabit]);
    setActiveHabitId(newHabit.id);
    setIsSidebarOpen(false); // 追加したら閉じる（スマホ向け）
  };

  // 習慣の削除
  const deleteHabit = (id) => {
    if (habits.length <= 1) {
      alert("最後の1つは削除できません");
      return;
    }
    if (!window.confirm("この習慣を削除しますか？")) return;

    const newHabits = habits.filter(h => h.id !== id);
    setHabits(newHabits);
    // 削除したのが選択中のやつだったら、先頭のものに切り替える
    if (id === activeHabitId) {
      setActiveHabitId(newHabits[0].id);
    }
  };

  // 習慣の名前変更
  const updateHabitName = (name) => {
    setHabits(habits.map(h => 
      h.id === activeHabitId ? { ...h, name } : h
    ));
  };

  // 完了/未完了の切り替え
  const toggleDay = (date) => {
    if (!date || !activeHabit) return;
    const dateId = date.toISOString().split('T')[0];
    
    setHabits(habits.map(h => {
      if (h.id !== activeHabitId) return h;
      
      const newCompleted = h.completed.includes(dateId)
        ? h.completed.filter(d => d !== dateId) // 削除
        : [...h.completed, dateId]; // 追加
        
      return { ...h, completed: newCompleted };
    }));
  };

  // 月移動
  const changeMonth = (offset) => {
    const newDate = new Date(currentDate.getFullYear(), currentDate.getMonth() + offset, 1);
    setCurrentDate(newDate);
  };

  // --- 3. カレンダー生成ロジック ---
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const today = new Date();
  
  const firstDayOfMonth = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  
  const days = [];
  for (let i = 0; i < firstDayOfMonth; i++) days.push(null);
  for (let i = 1; i <= daysInMonth; i++) days.push(new Date(year, month, i));

  const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  // 継続日数計算
  const streak = activeHabit ? activeHabit.completed.length : 0;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans flex overflow-hidden">
      
      {/* --- サイドバー (メニュー) --- */}
      <div className={`
        fixed inset-y-0 left-0 z-30 w-64 bg-white shadow-2xl transform transition-transform duration-300 ease-in-out
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
        md:relative md:translate-x-0 md:shadow-none md:border-r border-slate-200
      `}>
        <div className="p-6 h-full flex flex-col">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-xl font-bold flex items-center gap-2 text-indigo-600">
              <Activity /> Habits
            </h2>
            <button onClick={() => setIsSidebarOpen(false)} className="md:hidden p-1 text-slate-400">
              <X size={24} />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto space-y-2">
            {habits.map(habit => (
              <button
                key={habit.id}
                onClick={() => {
                  setActiveHabitId(habit.id);
                  if (window.innerWidth < 768) setIsSidebarOpen(false);
                }}
                className={`w-full text-left px-4 py-3 rounded-xl transition-all flex justify-between items-center group
                  ${activeHabitId === habit.id 
                    ? 'bg-indigo-50 text-indigo-700 font-bold shadow-sm' 
                    : 'text-slate-500 hover:bg-slate-100'}`}
              >
                <span className="truncate">{habit.name}</span>
                {activeHabitId === habit.id && (
                  <div className="w-2 h-2 rounded-full bg-indigo-500" />
                )}
              </button>
            ))}
          </div>

          <button 
            onClick={addHabit}
            className="mt-4 flex items-center justify-center gap-2 w-full py-3 border-2 border-dashed border-slate-300 rounded-xl text-slate-400 hover:border-indigo-400 hover:text-indigo-500 transition-colors font-bold"
          >
            <Plus size={18} /> Add Habit
          </button>
        </div>
      </div>

      {/* --- メインコンテンツ --- */}
      <div className="flex-1 flex flex-col h-screen overflow-y-auto bg-slate-50/50">
        
        {/* ヘッダー */}
        <header className="p-4 flex items-center justify-between md:justify-end">
          <button onClick={() => setIsSidebarOpen(true)} className="md:hidden p-2 bg-white rounded-lg shadow-sm text-slate-600">
            <Menu size={24} />
          </button>
          
          {/* 削除ボタン */}
          <button 
            onClick={() => deleteHabit(activeHabitId)}
            className="p-2 text-slate-300 hover:text-red-400 transition-colors"
            title="Delete Habit"
          >
            <Trash2 size={20} />
          </button>
        </header>

        <div className="flex-1 flex flex-col items-center pt-4 px-6 pb-20">
          
          {/* 習慣名入力 */}
          <div className="w-full max-w-md mb-8 text-center">
            <input 
              type="text" 
              value={activeHabit ? activeHabit.name : ''}
              onChange={(e) => updateHabitName(e.target.value)}
              className="text-3xl font-extrabold text-center bg-transparent border-b-2 border-transparent focus:border-indigo-200 outline-none px-2 py-1 w-full transition-all placeholder-slate-300 text-slate-800"
              placeholder="習慣名"
            />
            <p className="text-slate-400 text-sm font-medium mt-2">
              Total {streak} days completed
            </p>
          </div>

          {/* カレンダーコントロール */}
          <div className="w-full max-w-md flex justify-between items-center mb-6 px-4">
            <button onClick={() => changeMonth(-1)} className="p-2 hover:bg-white rounded-full transition-colors text-slate-500">
              <ChevronLeft size={24} />
            </button>
            <h2 className="text-lg font-bold text-slate-600">
              {year} <span className="text-slate-400">/</span> {month + 1}
            </h2>
            <button onClick={() => changeMonth(1)} className="p-2 hover:bg-white rounded-full transition-colors text-slate-500">
              <ChevronRight size={24} />
            </button>
          </div>

          {/* カレンダー本体 */}
          <div className="w-full max-w-md bg-white p-6 rounded-[2rem] shadow-xl shadow-slate-200/60 border border-slate-100">
            <div className="grid grid-cols-7 mb-4">
              {weekDays.map((day, i) => (
                <div key={day} className={`text-center text-[11px] font-bold uppercase tracking-widest ${i === 0 ? 'text-rose-400' : i === 6 ? 'text-sky-400' : 'text-slate-300'}`}>
                  {day}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-3">
              {days.map((date, index) => {
                if (!date) return <div key={`empty-${index}`} />;

                const dateId = date.toISOString().split('T')[0];
                // 配列の中にこの日付があるかチェック
                const isCompleted = activeHabit && activeHabit.completed.includes(dateId);
                const isToday = date.toDateString() === today.toDateString();

                return (
                  <button
                    key={dateId}
                    onClick={() => toggleDay(date)}
                    className={`
                      aspect-square rounded-2xl flex items-center justify-center text-sm font-bold transition-all duration-300 relative
                      ${isCompleted 
                        ? 'bg-indigo-500 text-white shadow-lg shadow-indigo-200 scale-100' 
                        : 'bg-slate-50 text-slate-400 hover:bg-slate-100 scale-95 hover:scale-100'}
                      ${isToday && !isCompleted ? 'ring-2 ring-indigo-400 ring-offset-2' : ''}
                    `}
                  >
                    {isCompleted ? <Check size={18} strokeWidth={3} /> : date.getDate()}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* モバイル用オーバーレイ（サイドバーが開いている時のみ） */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/20 z-20 md:hidden backdrop-blur-sm"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}
    </div>
  );
};

export default App;