import { useState } from "react";

// Hook for delete requests
export default function useDelete<T extends { _id: string }>(url: string) : {
    data: T[],                
    error: string | null,    
    loading: boolean,         
    deleteData: (deleteId: string) => Promise<void> 
} {

    // State for data, error and loading
    const [data, setData] = useState<T[]>([]);      
    const [error, setError] = useState<string | null>(null);  
    const [loading, setLoading] = useState<boolean>(false);

    // Delete an item by id
    const deleteData = async (deleteId: string) => {
        setLoading(true); 
        const originalPosts = [...data];  // Save the old data
        
        // Check if an id is given
        const itemToDelete = deleteId;
        if (!itemToDelete) throw new Error("Ingen ID angiven för borttagning");

        // Remove the item from the data
        setData((prevData) => prevData.filter((el) => el._id !== itemToDelete)); 
        
        try {
            // Get the token from localStorage
            const token = localStorage.getItem("token");

            // Send the delete request to the server
            const deleteCategoryById = await fetch(`${url}/${deleteId}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (!deleteCategoryById.ok) {
                throw new Error('Misslyckades att ta bort item..');
            }

            setError('');  // Clear the error if the delete worked

        } catch (error) {
            console.error(error); 
            setError('Misslyckades att ta bort item..');  
            setData(originalPosts);  // Put back the old data
        } finally {
            setLoading(false); 
        }
    };

    // Return data, error, loading and the delete function
    return {data, error, loading, deleteData};
}