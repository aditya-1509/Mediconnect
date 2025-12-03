import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const DoctorPagination = ({ currentPage, totalPages, onPageChange }) => {
    if (totalPages <= 1) return null;

    return (
        <div className="mt-10 flex justify-center items-center gap-3">
            <button
                onClick={() => onPageChange(currentPage - 1)}
                disabled={currentPage <= 1}
                className={`flex items-center gap-2 px-4 py-2 border rounded-lg transition font-medium ${currentPage <= 1
                        ? 'border-gray-200 text-gray-300 cursor-not-allowed'
                        : 'border-gray-300 text-gray-600 hover:border-primary hover:bg-sage-light'
                    }`}
            >
                <ChevronLeft className="w-5 h-5" />
                Previous
            </button>

            <span className="px-4 py-2 text-slate-900 font-bold bg-white border border-gray-200 rounded-lg shadow-sm">
                Page {currentPage} of {totalPages}
            </span>

            <button
                onClick={() => onPageChange(currentPage + 1)}
                disabled={currentPage >= totalPages}
                className={`flex items-center gap-2 px-4 py-2 border rounded-lg transition font-medium ${currentPage >= totalPages
                        ? 'border-gray-200 text-gray-300 cursor-not-allowed'
                        : 'border-gray-300 text-gray-600 hover:border-primary hover:bg-sage-light'
                    }`}
            >
                Next
                <ChevronRight className="w-5 h-5" />
            </button>
        </div>
    );
};

export default DoctorPagination;
