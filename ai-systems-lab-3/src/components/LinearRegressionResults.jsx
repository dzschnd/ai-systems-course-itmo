import {inverseMatrix, multiplyMatrices, transpose} from "../utils/matriceUtils.js";
import {useEffect, useState} from "react";

const LinearRegressionResults = ({data, featureSet, dependantColumn, onResultsChange}) => {
    const [results, setResults] = useState({ coefficients: [], predictions: [], mse: null, r2: null });

    function performLinearRegression(data) {
        // Разделяем данные на обучающий и тестовый наборы
        const trainSize = Math.floor(data.length * 0.7);
        const trainData = data.slice(0, trainSize);
        const testData = data.slice(trainSize);

        // X - независимые параметры, Y - зависимый параметр
        const XTrain = trainData.map(row => featureSet.map(feature => parseFloat(row[feature])));
        const YTrain = trainData.map(row => parseFloat(row[dependantColumn]));

        // Добавляем колонку из единиц (для свободного члена)
        const XbTrain = XTrain.map(row => [1, ...row]);

        // beta = (X^T * X)^(-1) * X^T * Y
        const Xt = transpose(XbTrain); // X^T
        const XtX = multiplyMatrices(Xt, XbTrain); // X^T * X
        const XtXInv = inverseMatrix(XtX); // (X^T * X)^(-1)
        const XtY = multiplyMatrices(Xt, YTrain.map(v => [v])); // X^T * y
        const beta = multiplyMatrices(XtXInv, XtY); // beta = (X^T * X)^(-1) * X^T * y


        const XTest = testData.map(row => featureSet.map(feature => parseFloat(row[feature])));

        // Добавляем колонку из единиц (для свободного члена)
        const XbTest = XTest.map(row => [1, ...row]);
        const YPred = multiplyMatrices(XbTest, beta).map(row => row[0]);

        // Среднее квадратичное отклонение
        const mse = YPred.reduce((acc, val, index) => acc + Math.pow(val - parseFloat(testData[index][dependantColumn]), 2), 0) / YPred.length;

        // Настоящие значения зависящего параметра
        const YTrue = testData.map(row => parseFloat(row[dependantColumn]));
        // Средние значения зависящего параметра
        const YMean = YTrue.reduce((acc, val) => acc + val, 0) / YTrue.length;
        // Остаточная сумма квадратов
        const ssRes = YTrue.reduce((acc, val, index) => acc + Math.pow(val - YPred[index], 2), 0);
        // Полная сумма квадратов
        const ssTotal = YTrue.reduce((acc, val) => acc + Math.pow(val - YMean, 2), 0);
        // Коэффициент детерминации
        const r2 = 1 - (ssRes / ssTotal);

        setResults({
            coefficients: beta.flat(),
            predictions: YPred, // При желании можно вывести предсказания
            mse: mse,
            r2: r2,
        });
        onResultsChange({
            coefficients: beta.flat(),
            predictions: YPred, // При желании можно вывести предсказания
            mse: mse,
            r2: r2,
        });
    }

    useEffect(() => {
        if (data.length > 0) {

            // массив для мин/макс значений
            const minMaxValues = {};

            data.forEach(row => {
                // Заполнения массива мин/макс значений
                Object.keys(row).forEach(column => {
                    const value = parseFloat(row[column]);
                    if (!isNaN(value)) {
                        if (!minMaxValues[column]) {
                            minMaxValues[column] = { min: value, max: value };
                        } else {
                            minMaxValues[column].min = Math.min(minMaxValues[column].min, value);
                            minMaxValues[column].max = Math.max(minMaxValues[column].max, value);
                        }
                    }
                });
            });

            // Нормировка с помощью мин/макс метода
            data.forEach(row => {
                Object.keys(row).forEach(column => {
                    const value = parseFloat(row[column]);
                    if (!isNaN(value)) {
                        const { min, max } = minMaxValues[column];
                        row[column] = (value - min) / (max - min);
                    }
                });
            });

            performLinearRegression(data);
        }
    }, [data]);

    if (data.length === 0) {
        return <p>Loading data...</p>;
    }

    return (
        <div className={' rounded-lg border-2 border-black p-2'}>
            <h3 className={'mb-4'}> for <span className={'underline'}>{dependantColumn}</span> on <span className={'underline'}>{featureSet.join(', ')}</span>
            </h3>
            <div className={'mb-4'}>
                <h3 className="font-semibold">Coefficients:</h3>
                <pre>{JSON.stringify(results.coefficients, null, 2)}</pre>
            </div>
            <div className={'mb-4'}>
                <h3 className="font-semibold">Mean Squared Error:</h3>
                <p>{results.mse}</p>
            </div>
            <div>
                <h3 className="font-semibold">Determination Coefficient:</h3>
                <p>{results.r2}</p>
            </div>
        </div>
    )
}

export default LinearRegressionResults;