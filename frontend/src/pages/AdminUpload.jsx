import React, { useState } from 'react';
import Header from '../components/Layout/Header';
import { 
  UploadCloud, 
  FileText, 
  CheckCircle2, 
  AlertCircle, 
  RotateCcw, 
  Sparkles,
  Database,
  Download
} from 'lucide-react';
import api from '../services/api';

const AdminUpload = () => {
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState('');
  const [error, setError] = useState('');
  const [reseeding, setReseeding] = useState(false);
  const [reseedSuccess, setReseedSuccess] = useState('');

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setError('');
      setUploadSuccess('');
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) {
      setError('Please select a valid CSV file to upload.');
      return;
    }

    const formData = new FormData();
    formData.append('file', file);

    setUploading(true);
    setError('');
    setUploadSuccess('');

    try {
      const res = await api.post('/admin/upload-csv', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setUploadSuccess(res.data.message || 'File processed and students scored successfully!');
      setFile(null);
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to upload CSV.');
    } finally {
      setUploading(false);
    }
  };

  const handleReseed = async () => {
    if (!window.confirm('Are you sure you want to re-seed the entire database with 500 synthetic student records?')) {
      return;
    }

    setReseeding(true);
    setReseedSuccess('');
    setError('');

    try {
      const res = await api.post('/admin/reseed?count=500');
      setReseedSuccess(res.data.message);
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to reseed database.');
    } finally {
      setReseeding(false);
    }
  };

  const downloadSampleCSV = () => {
    const csvContent = "roll_number,name,email,department,batch_year,current_pct,absence_streak,monday_pattern,semester_gpa,internal_test_avg,backlog_count,grade_trend,lms_login_recency_days,assignment_late_pct,library_visits_monthly,remedial_attendance_pct,family_income_bracket,first_generation,fee_delay_streak,scholarship_status,commute_distance_km\n22BEIT101,Rohan Mehta,rohan.mehta@ldrphackathon.edu.in,Information Technology,2022,54.5,6,True,4.2,35.0,3,declining,18,65.0,1,10.0,2,True,2,applied,24.5";
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', 'sample_erp_student_data.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="flex-1 flex flex-col min-w-0">
      <Header 
        title="ERP Integration & Data Ingestion" 
        subtitle="Upload institutional student cohorts from ERP/SIS or regenerate benchmark synthetic datasets" 
      />

      <div className="p-8 space-y-6 max-w-5xl w-full mx-auto">
        {/* Success / Error Banners */}
        {uploadSuccess && (
          <div className="p-4 bg-emerald-500/15 border border-emerald-500/30 rounded-2xl flex items-center gap-3 text-emerald-400 text-xs font-semibold animate-fade-in">
            <CheckCircle2 className="w-5 h-5 shrink-0" />
            <span>{uploadSuccess}</span>
          </div>
        )}

        {reseedSuccess && (
          <div className="p-4 bg-sky-500/15 border border-sky-500/30 rounded-2xl flex items-center gap-3 text-sky-400 text-xs font-semibold animate-fade-in">
            <Sparkles className="w-5 h-5 shrink-0" />
            <span>{reseedSuccess}</span>
          </div>
        )}

        {error && (
          <div className="p-4 bg-rose-500/15 border border-rose-500/30 rounded-2xl flex items-center gap-3 text-rose-400 text-xs font-semibold animate-fade-in">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Section 1: CSV Upload Box */}
        <div className="glass-card rounded-2xl border border-slate-800 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
                <UploadCloud className="w-5 h-5 text-sky-400" />
                <span>Bulk CSV ERP Ingestion</span>
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Ingest student batches with multi-dimensional attendance, grade, LMS, and socio-economic signals.
              </p>
            </div>

            <button
              onClick={downloadSampleCSV}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-700 rounded-xl text-xs text-slate-300 transition-colors"
            >
              <Download className="w-3.5 h-3.5 text-sky-400" />
              <span>Sample CSV Template</span>
            </button>
          </div>

          <form onSubmit={handleUpload} className="space-y-4 pt-2">
            <div className="border-2 border-dashed border-slate-700/80 hover:border-sky-500/60 rounded-2xl p-8 text-center transition-colors bg-slate-950/40">
              <input
                type="file"
                accept=".csv"
                id="csv-file-input"
                onChange={handleFileChange}
                className="hidden"
              />
              <label
                htmlFor="csv-file-input"
                className="cursor-pointer flex flex-col items-center justify-center space-y-2"
              >
                <div className="h-12 w-12 rounded-2xl bg-sky-500/10 text-sky-400 flex items-center justify-center">
                  <FileText className="w-6 h-6" />
                </div>
                <div className="text-xs font-bold text-slate-200">
                  {file ? file.name : 'Click to browse or drop student records CSV'}
                </div>
                <div className="text-[11px] text-slate-500">
                  Supported format: UTF-8 CSV with mandatory roll_number, name, email columns
                </div>
              </label>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={!file || uploading}
                className="px-6 py-2.5 bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-400 hover:to-indigo-500 text-white text-xs font-bold rounded-xl shadow-md shadow-sky-500/20 transition-all disabled:opacity-50 flex items-center gap-2"
              >
                {uploading ? 'Processing & Inference...' : 'Upload & Run AI Pipeline'}
              </button>
            </div>
          </form>
        </div>

        {/* Section 2: Reseed Synthetic Benchmark Generator */}
        <div className="glass-card rounded-2xl border border-slate-800 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
                <Database className="w-5 h-5 text-indigo-400" />
                <span>Synthetic Cohort Benchmark Reseeder</span>
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Generate 500 realistic student records across 5 engineering departments with ground-truth target correlation.
              </p>
            </div>
          </div>

          <div className="pt-2 flex items-center justify-between">
            <div className="text-xs text-slate-400 max-w-md">
              Clears current database records and regenerates balanced synthetic student profiles across all 4 risk tiers.
            </div>

            <button
              onClick={handleReseed}
              disabled={reseeding}
              className="px-5 py-2.5 bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 border border-indigo-500/40 text-xs font-bold rounded-xl flex items-center gap-2 transition-all disabled:opacity-50"
            >
              <RotateCcw className={`w-4 h-4 ${reseeding ? 'animate-spin' : ''}`} />
              <span>{reseeding ? 'Regenerating Cohort...' : 'Reseed 500 Students'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminUpload;
