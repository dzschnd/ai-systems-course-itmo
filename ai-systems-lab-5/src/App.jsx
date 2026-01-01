import React, {useEffect, useState} from 'react';
import Papa from 'papaparse';

import DecisionTreeResults from "./components/DecisionTreeResults.jsx";

const App = () => {
    const [data, setData] = useState([]);
    const [randomFeatures, setRandomFeatures] = useState([]);

    useEffect(() => {
        const fetchData = async () => {
            const response = await fetch('/grades.csv');
            const reader = response.body.getReader();
            const result = await reader.read();
            const decoder = new TextDecoder('utf-8');
            const csv = decoder.decode(result.value);

            // парсим файл
            Papa.parse(csv, {
                header: true,
                complete: (results) => {
                    const processedData = results.data.map((row) => {
                        const grade = parseFloat(row["GRADE"]);
                        const successThreshold = 4;
                        const success = grade >= successThreshold ? "0" : "1";

                        const updatedRow = { ...row, SUCCESS: success };

                        const columnsToExclude = ["STUDENT ID", "COURSE ID", "GRADE"];

                        return Object.keys(updatedRow)
                            .filter(key => !columnsToExclude.includes(key))
                            .reduce((obj, key) => {
                                obj[key] = updatedRow[key];
                                return obj;
                            }, {});
                    });

                    console.log(processedData);

                    setData(processedData);

                    const featureNames = Object.keys(processedData[0]);

                    const randomIndices = new Set();
                    const n = featureNames.length;
                    const sqrtN = Math.floor(Math.sqrt(n));
                    while (randomIndices.size < sqrtN) {
                        randomIndices.add(Math.floor(Math.random() * n));
                    }

                    const randomFeatureSet = Array.from(randomIndices).map(index => featureNames[index]);

                    setRandomFeatures(randomFeatureSet);
                    setData(processedData);
                },
                error: (error) => {
                    console.error('Error parsing CSV:', error);
                },
            });
        };

        fetchData();
    }, []);

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4">
            <div className="bg-white rounded-lg shadow-md p-10 w-full max-w-screen-xl">
                <h1 className="text-3xl font-semibold my-4 underline text-center">Лабораторная работа №5</h1>
                <h3 className="text-l font-semibold my-4 text-right">Сафарзаде Джунайд, P3309</h3>

                <h2 className="text-xl font-semibold my-4 underline">Результаты реализации дерева решений</h2>
                <DecisionTreeResults data={data} featureSet={randomFeatures}/>
            </div>
        </div>
    );
};

export default App;
