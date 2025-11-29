// src/hooks/useCharts.js
import { useState, useEffect } from "react";
import {
  getEvaluationsChart,
  getExamsChart,
  getRatingsChart,
  getStagesChart,
  getReportsChart,
  getStudentsChart
} from "../services/apiService";

export const useCharts = () => {
  const [charts, setCharts] = useState({
    evaluations: [],
    exams: [],
    ratings: [],
    stages: [],
    reports: [],
    students: [],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCharts = async () => {
      setLoading(true);
      const [evals, exams, ratings, stages, reports, students] = await Promise.all([
        getEvaluationsChart(),
        getExamsChart(),
        getRatingsChart(),
        getStagesChart(),
        getReportsChart(),
        getStudentsChart()
      ]);
      setCharts({
        evaluations: evals.data || [],
        exams: exams.data || [],
        ratings: ratings.data || [],
        stages: stages.data || [],
        reports: reports.data || [],
        students: students.data || [],
      });
      setLoading(false);
    };

    fetchCharts();
  }, []);

  return { charts, loading };
};
