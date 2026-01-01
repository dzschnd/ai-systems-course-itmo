import React, { useEffect, useState } from 'react';
import Papa from 'papaparse';

import StatsInfo from "./components/StatsInfo.jsx";
import StatsPlot from "./components/StatsPlot.jsx";
import LinearRegressionResults from "./components/LinearRegressionResults.jsx";

const App = () => {
  const [data, setData] = useState([]);
  const [stats, setStats] = useState({});
  const [results1, setResults1] = useState({ coefficients: [], predictions: [], mse: null, r2: null });
  const [results2, setResults2] = useState({ coefficients: [], predictions: [], mse: null, r2: null });
  const [results3, setResults3] = useState({ coefficients: [], predictions: [], mse: null, r2: null });

  useEffect(() => {
    const fetchData = async () => {
      const response = await fetch('/Student_Performance.csv');
      const reader = response.body.getReader();
      const result = await reader.read();
      const decoder = new TextDecoder('utf-8');
      const csv = decoder.decode(result.value);

      // парсим файл
      Papa.parse(csv, {
        header: true,
        complete: (results) => {
          console.log('Parsed CSV data: ', results.data);

          // убираем 10001 запись в сете с пустыми данными
          const truncatedData = results.data.slice(0, -1);

          truncatedData.forEach(row => {
            // Да = 1, Нет = 0
            row['Extracurricular Activities'] = row['Extracurricular Activities'] === 'Yes' ? 1 : 0;

            // Синтетический признак: отношение времени учебы к времени сна
            const hoursStudied = parseFloat(row['Hours Studied']);
            const sleepHours = parseFloat(row['Sleep Hours']);
            row['Study to Sleep Ratio'] = sleepHours > 0 ? hoursStudied / sleepHours : 0;

            // Обработка отсутствующих значений
            Object.keys(row).forEach(column => {
              data.map(row => parseFloat(row[column])).filter(value => !isNaN(value));
            });
          });

          setData(truncatedData);
          },
        error: (error) => {
          console.error('Error parsing CSV:', error);
        },
      });
    };

    fetchData();
  }, []);

  return (
      <div className="min-h-screen flex justify-center bg-gray-100 p-4">
        <div className="bg-white rounded-lg shadow-md p-10 w-full max-w-screen-xl">
          <h1 className="text-3xl font-semibold my-4 underline text-center">Лабораторная работа №3</h1>
          <h3 className="text-l font-semibold my-4 text-right">Сафарзаде Джунайд, P3309</h3>

          <h2 className="text-xl font-semibold my-4 underline">Статистические показатели</h2>
          <StatsInfo data={data} onStatsChange={setStats}/>

          <h2 className="text-xl font-semibold my-4 underline">График статистики</h2>
          <StatsPlot stats={stats}/>

          <h2 className="text-xl font-semibold my-4 underline">Результаты линейной регрессии</h2>
          <div className="grid grid-cols-3 gap-4 mt-6">
            <LinearRegressionResults
                data={data}
                featureSet={['Hours Studied', 'Sleep Hours', 'Previous Scores', 'Sample Question Papers Practiced', 'Extracurricular Activities']}
                dependantColumn={'Performance Index'}
                onResultsChange={setResults1}
            />
            <LinearRegressionResults
                data={data}
                featureSet={['Sleep Hours', 'Extracurricular Activities', 'Previous Scores']}
                dependantColumn={'Performance Index'}
                onResultsChange={setResults2}
            />
            <LinearRegressionResults
                data={data}
                featureSet={['Study to Sleep Ratio', 'Sample Question Papers Practiced', 'Extracurricular Activities']}
                dependantColumn={'Performance Index'}
                onResultsChange={setResults3}
            />
          </div>
        </div>
      </div>
  );
};

export default App;
