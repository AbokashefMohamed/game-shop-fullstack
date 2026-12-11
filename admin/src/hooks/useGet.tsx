import { useState, useEffect } from "react";


// Hook for get requests
export default function useGet<T>(url: string, updateStatus: boolean, id?: string, authToken?: string) : {
    data: T,              
    error: string | null, 
    loading: boolean,     
    fetchData: () => Promise<void>  // Function to get the data
} {

    // State for data, error and loading
    const [data, setData] = useState<T>([] as T);    
    const [error, setError] = useState<string | null>(null);  
    const [loading, setLoading] = useState<boolean>(false);

    // Get the data again when url, id or updateStatus changes
    useEffect(() => {
        fetchData();  // Get the data
    }, [url, id, updateStatus]); 
    
    // Function to get the data
    const fetchData = async () => {
        setLoading(true); 
        try {
            let response;
            
            // Make the url, use the id if there is one
            let urlWithId = url;
            if (id) {
                urlWithId = `${url}/${id}`;  // Add the id to the url if it exists
            }
            
            if (!authToken) {
                response = await fetch(urlWithId);  // Send the get request
            } else {
                response = await fetch(urlWithId, {
                    method: "GET",   // or another method if needed
                    headers: {"Authorization": `Bearer ${authToken}`},  // Add headers here
                    
                });
            }
           

            if (!response.ok) {
                throw Error("Fel vid hämtning av data" + response.status); 
            }

            
            const fetchedData = await response.json();  // Save the data
            
            setData(fetchedData);
            setError(null);
        } catch (error) {
            console.error("Fel:", error);
            setError("Kunde inte hämta data.");
        } finally {
            setLoading(false); 
        }
    };

    // Return the state and the functions
    return {data, error, loading, fetchData};
}