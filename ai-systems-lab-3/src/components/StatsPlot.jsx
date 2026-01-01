import React, {useEffect, useState} from "react";
import {Bar} from "react-chartjs-2";
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend,
} from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const StatsPlot = ({stats}) => {
    const chartData = {
        labels: Object.keys(stats),
        datasets: [
            {
                label: 'Mean',
                data: Object.values(stats).map(stat => stat.mean),
                backgroundColor: 'rgba(153, 102, 255, 0.5)',
            },
            {
                label: 'Standard Deviation',
                data: Object.values(stats).map(stat => stat.stdDev),
                backgroundColor: 'rgba(255, 159, 64, 0.5)',
            },
            {
                label: 'Min',
                data: Object.values(stats).map(stat => stat.min),
                backgroundColor: 'rgba(255, 99, 132, 0.5)',
            },
            {
                label: 'Max',
                data: Object.values(stats).map(stat => stat.max),
                backgroundColor: 'rgba(54, 162, 235, 0.5)',
            },
            {
                label: 'Q1',
                data: Object.values(stats).map(stat => stat.q1),
                backgroundColor: 'rgba(75, 192, 192, 0.5)',
            },
            {
                label: 'Q2',
                data: Object.values(stats).map(stat => stat.q2),
                backgroundColor: 'rgba(255, 206, 86, 0.5)',
            },
            {
                label: 'Q3',
                data: Object.values(stats).map(stat => stat.q3),
                backgroundColor: 'rgba(255, 99, 132, 0.5)',
            },
        ],
    };

    return (
        <Bar data={chartData} options={{responsive: true}}/>
    )
}

export default StatsPlot;

