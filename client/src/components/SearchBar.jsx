import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const SearchBar = () => {
    const [query, setQuery] = useState('');
    const navigate = useNavigate();

    const handleSearch = (e) => {
        e.preventDefault();
        if (query.trim()) {
            navigate(`/doctors?search=${encodeURIComponent(query)}`);
        }
    };

    return (
        <form onSubmit={handleSearch} className="flex w-full bg-white rounded-lg shadow-lg overflow-hidden p-1">
            <input
                type="text"
                className="flex-grow px-4 py-3 text-gray-700 focus:outline-none"
                placeholder="Search doctors, clinics, hospitals, etc."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
            />
            <button
                type="submit"
                className="bg-primary text-white px-8 py-3 font-semibold hover:bg-blue-700 transition-colors rounded-md"
            >
                Search
            </button>
        </form>
    );
};

export default SearchBar;
