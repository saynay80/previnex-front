import { useState, useEffect, useRef } from "react";
import apiService from "@/services/apiService";

const useTableData = (endpoint, defaultPerPage = 5) => {
    const initialPerPage = useRef(
        Number(localStorage.getItem(`perPage:${endpoint}`)) || defaultPerPage
    );

    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [perPage, setPerPage] = useState(initialPerPage.current);
    const [totalPages, setTotalPages] = useState(1);
    const [searchQuery, setSearchQuery] = useState("");

    const isManualFetch = useRef(false);

    useEffect(() => {
        if (isManualFetch.current) {
            isManualFetch.current = false;
            return;
        }
        fetchData({ page: currentPage, per_page: perPage, search: searchQuery, preservePage: false });
    }, [currentPage, perPage, searchQuery]);

    useEffect(() => {
        localStorage.setItem(`perPage:${endpoint}`, perPage);
    }, [perPage, endpoint]);

    const fetchData = async (
        { page = currentPage, per_page = perPage, search = searchQuery, preservePage = true } = {}
    ) => {
        setLoading(true);
        try {
            const response = await apiService.post(`${endpoint}`, {
                page,
                per_page,
                search,
            });

            const newData = response?.data || [];
            const newTotalPages = response?.last_page || 1;
            const newCurrentPage = response?.current_page || 1;

            setData(newData);
            setTotalPages(newTotalPages);

            if (!preservePage) {
                setCurrentPage(newCurrentPage);
            }
        } catch (err) {
            setError("Error al cargar los datos. Inténtalo nuevamente.");
            setData([]);
            setTotalPages(1);
            if (!preservePage) {
                setCurrentPage(1);
            }
        } finally {
            setLoading(false);
        }
    };

    const handleStatusChange = async (id) => {
        setData((prevData) =>
            prevData.map((item) =>
                item.id === id
                    ? { ...item, status: { ...item.status, id: item.status.id === 1 ? 2 : 1 } }
                    : item
            )
        );

        isManualFetch.current = true;

        setCurrentPage((prevPage) => {
            fetchData({ page: prevPage, per_page: perPage, search: searchQuery, preservePage: true });
            return prevPage;
        });
    };

    return {
        data,
        loading,
        error,
        currentPage,
        perPage,
        totalPages,
        searchQuery,
        setCurrentPage,
        setPerPage,
        setSearchQuery,
        handleStatusChange,
        fetchData,
    };
};

export default useTableData;
