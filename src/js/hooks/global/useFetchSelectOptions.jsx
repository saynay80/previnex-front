import { useState, useEffect } from "react";
import apiService from "@/services/apiService";

const useFetchOptions = (endpoint) => {
    const [options, setOptions] = useState([]);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const response = await apiService.get(endpoint);
                setOptions(response.data.map(item => ({
                    value: item.id,
                    label: item.name
                })));
            } catch (error) {
                console.error("Error al cargar opciones:", error);
            }
        };

        fetchData();
    }, [endpoint]);

    return options;
};

export default useFetchOptions;
