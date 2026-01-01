import React, { useState, useEffect } from "react";
import { Scatter } from 'react-chartjs-2';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    Title,
    Tooltip,
    Legend,
    LineElement
} from 'chart.js';

// Register Chart.js components
ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    Title,
    Tooltip,
    Legend,
    LineElement
);

const DecisionTreeResults = ({ data, featureSet }) => {
    const [tree, setTree] = useState({});
    const [metrics, setMetrics] = useState({ accuracy: 0, precision: 0, recall: 0, f1Score: 0 });
    const [prData, setPrData] = useState([]); // To store precision-recall points
    const [rocData, setRocData] = useState([]); // To store ROC curve points

    useEffect(() => {
        if (data.length > 0 && featureSet.length > 0) {
            const classLabel = 'SUCCESS';
            const decisionTree = buildDecisionTree(data, featureSet, classLabel);
            console.log("Attributes: " + featureSet);

            setTree(decisionTree);
            evaluateModel(decisionTree, data);
        }
    }, [data, featureSet]);

    const buildDecisionTree = (data, attributes, classLabel) => {
        const classes = new Set(data.map(row => row[classLabel]));

        if (classes.size === 1) {
            const classCounts = getClassCounts(data, classLabel);
            return { label: [...classes][0], classCounts };
        }

        if (attributes.length === 0) {
            const majorityClass = getMajorityClass(data, classLabel);
            const classCounts = getClassCounts(data, classLabel);
            return { label: majorityClass, classCounts };
        }

        const gains = attributes.map(attribute => ({
            attribute,
            gain: calculateInformationGain(data, attribute, classLabel),
        }));

        const bestSplit = gains.reduce((best, current) => (current.gain > best.gain ? current : best), gains[0]);
        const tree = { attribute: bestSplit.attribute, branches: {} };

        const attributeValues = new Set(data.map(row => row[bestSplit.attribute]).filter(value => value !== undefined && value !== null));

        attributeValues.forEach(value => {
            const subset = data.filter(row => row[bestSplit.attribute] === value);
            const remainingAttributes = attributes.filter(attr => attr !== bestSplit.attribute);

            if (subset.length === 0) {
                const majorityClass = getMajorityClass(data, classLabel);
                const classCounts = getClassCounts(data, classLabel);
                tree.branches[value] = { label: majorityClass, classCounts };
            } else {
                tree.branches[value] = buildDecisionTree(subset, remainingAttributes, classLabel);
            }
        });

        return tree;
    };

    const getClassCounts = (data, classLabel) => {
        const counts = {};
        data.forEach(row => {
            const label = row[classLabel];
            counts[label] = (counts[label] || 0) + 1;
        });
        return counts;
    };

    const getMajorityClass = (data, classLabel) => {
        const classCounts = getClassCounts(data, classLabel);
        return Object.keys(classCounts).reduce((a, b) => classCounts[a] > classCounts[b] ? a : b);
    };

    const calculateInformationGain = (data, attribute, classLabel) => {
        const total = data.length;
        const attributeValues = new Set(data.map(row => row[attribute]));
        let weightedEntropy = 0;

        attributeValues.forEach(value => {
            const subset = data.filter(row => row[attribute] === value);
            if (subset.length > 0) {
                weightedEntropy += (subset.length / total) * calculateEntropy(subset, classLabel);
            }
        });

        const entropyBefore = calculateEntropy(data, classLabel);
        return entropyBefore - weightedEntropy;
    };

    const calculateEntropy = (data, classLabel) => {
        const total = data.length;
        const classCounts = {};
        data.forEach(row => {
            const label = row[classLabel];
            classCounts[label] = (classCounts[label] || 0) + 1;
        });

        return Object.values(classCounts).reduce((entropy, count) => {
            const prob = count / total;
            return entropy - prob * Math.log2(prob);
        }, 0);
    };

    // Predict function that returns a probability for class "1"
    const predict = (tree, instance) => {
        if (tree.label) {
            const classCounts = tree.classCounts || {};
            const total = Object.values(classCounts).reduce((a, b) => a + b, 0);

            if (total === 0) {
                console.warn('Leaf node with no data! Returning neutral probability.');
                return 0.5;
            }

            const probClass1 = classCounts["1"] ? classCounts["1"] / total : 0.5;
            return probClass1;
        }

        const value = instance[tree.attribute];
        if (tree.branches && tree.branches.hasOwnProperty(value)) {
            return predict(tree.branches[value], instance);
        }

        return 0.5;
    };

    // Evaluate model and calculate metrics
    const evaluateModel = (decisionTree, data) => {
        const trueLabels = data.map(row => row['SUCCESS']);
        const predictedProbs = data.map(row => parseFloat(predict(decisionTree, row)));

        console.log("Predicted Probabilities: ", predictedProbs);

        // Convert probabilities to binary predictions (0 or 1)
        const predictedLabels = predictedProbs.map(prob => (prob >= 0.5 ? "1" : "0"));

        // Calculate Precision-Recall and ROC points
        const precisionRecallPoints = calculatePrecisionRecallAtThresholds(trueLabels, predictedProbs);
        const rocPoints = calculateRocPoints(trueLabels, predictedProbs);

        setPrData(precisionRecallPoints); // Save precision-recall points
        setRocData(rocPoints); // Save ROC curve points

        // Calculate metrics
        const accuracy = getAccuracy(trueLabels, predictedLabels);
        const precision = getPrecision(trueLabels, predictedLabels);
        const recall = getRecall(trueLabels, predictedLabels);
        const f1Score = getF1Score(precision, recall);

        setMetrics({ accuracy, precision, recall, f1Score });
    };

    // Calculate Precision and Recall at different thresholds
    const calculatePrecisionRecallAtThresholds = (trueLabels, predictedProbs) => {
        const thresholds = Array.from({ length: 101 }, (_, i) => i / 100); // 101 thresholds between 0 and 1
        return thresholds.map(threshold => {
            const predictions = predictedProbs.map(prob => (prob >= threshold ? "1" : "0"));
            const precision = getPrecision(trueLabels, predictions);
            const recall = getRecall(trueLabels, predictions);
            return { x: recall, y: precision };
        });
    };

    // Calculate ROC Points (FPR vs TPR)
    const calculateRocPoints = (trueLabels, predictedProbs) => {
        const thresholds = Array.from({ length: 101 }, (_, i) => i / 100); // 101 thresholds between 0 and 1
        return thresholds.map(threshold => {
            const predictions = predictedProbs.map(prob => (prob >= threshold ? "1" : "0"));

            const tpr = getRecall(trueLabels, predictions); // Recall is TPR
            const fpr = getFPR(trueLabels, predictions); // Calculate FPR

            return { x: fpr, y: tpr };
        });
    };

    // Calculate False Positive Rate (FPR)
    const getFPR = (trueLabels, predictions) => {
        const falsePositive = predictions.filter((pred, index) => pred === "1" && trueLabels[index] === "0").length;
        const trueNegative = predictions.filter((pred, index) => pred === "0" && trueLabels[index] === "0").length;
        return trueNegative + falsePositive === 0 ? 0 : falsePositive / (falsePositive + trueNegative);
    };

    // Metrics calculations
    const getAccuracy = (trueLabels, predictions) => {
        const correct = trueLabels.filter((label, index) => label === predictions[index]).length;
        return correct / trueLabels.length;
    };

    const getPrecision = (trueLabels, predictions) => {
        const truePositive = predictions.filter((pred, index) => pred === "1" && trueLabels[index] === "1").length;
        const falsePositive = predictions.filter((pred, index) => pred === "1" && trueLabels[index] === "0").length;
        return truePositive + falsePositive === 0 ? 0 : truePositive / (truePositive + falsePositive);
    };

    const getRecall = (trueLabels, predictions) => {
        const truePositive = predictions.filter((pred, index) => pred === "1" && trueLabels[index] === "1").length;
        const falseNegative = predictions.filter((pred, index) => pred === "0" && trueLabels[index] === "1").length;
        return truePositive + falseNegative === 0 ? 0 : truePositive / (truePositive + falseNegative);
    };

    const getF1Score = (precision, recall) => {
        if (precision + recall === 0) return 0; // Avoid division by zero
        return (2 * precision * recall) / (precision + recall);
    };

    return (
        <div>
            <h2>Decision Tree Metrics</h2>
            <div>
                <p>Accuracy: {metrics.accuracy}</p>
                <p>Precision: {metrics.precision}</p>
                <p>Recall: {metrics.recall}</p>
                <p>F1-Score: {metrics.f1Score}</p>
                <pre>{JSON.stringify(tree, null, 2)}</pre>
            </div>
            <div>
                <h3>Precision-Recall Curve (AUC-PR)</h3>
                <Scatter
                    data={{
                        datasets: [{
                            label: 'Precision-Recall Curve',
                            data: prData, // Points generated from different thresholds
                            backgroundColor: 'rgba(75, 192, 192, 0.6)',
                            borderColor: 'rgba(75, 192, 192, 1)',
                            pointRadius: 3,
                            pointHoverRadius: 5,
                            showLine: true,
                            borderWidth: 2
                        }]
                    }}
                    options={{
                        responsive: true,
                        scales: {
                            x: {
                                type: 'linear',
                                title: {
                                    display: true,
                                    text: 'Recall'
                                }
                            },
                            y: {
                                type: 'linear',
                                title: {
                                    display: true,
                                    text: 'Precision'
                                }
                            }
                        }
                    }}
                />
            </div>
            <div>
                <h3>ROC Curve (AUC-ROC)</h3>
                <Scatter
                    data={{
                        datasets: [{
                            label: 'ROC Curve',
                            data: rocData, // Points generated from different thresholds
                            backgroundColor: 'rgba(255, 99, 132, 0.6)',
                            borderColor: 'rgba(255, 99, 132, 1)',
                            pointRadius: 3,
                            pointHoverRadius: 5,
                            showLine: true,
                            borderWidth: 2
                        }]
                    }}
                    options={{
                        responsive: true,
                        scales: {
                            x: {
                                type: 'linear',
                                title: {
                                    display: true,
                                    text: 'False Positive Rate'
                                }
                            },
                            y: {
                                type: 'linear',
                                title: {
                                    display: true,
                                    text: 'True Positive Rate'
                                }
                            }
                        }
                    }}
                />
            </div>
        </div>
    );
};

export default DecisionTreeResults;
