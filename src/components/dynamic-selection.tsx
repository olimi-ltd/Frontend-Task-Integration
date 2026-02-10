import React, { useEffect, useState } from 'react'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { DynamicSelectionProps } from '@/types/agent-form.types';
import api from '@/lib/axios';

interface Item {
    name: string;
    id: string
}

const DynamicSelection = ({ value, onValueChange, url, placeholder }: DynamicSelectionProps) => {

    const [loading, setLoading] = useState(false)
    const [data, setData] = useState([])

    const fetchData = async () => {
        try {
            setLoading(true)
            const res = await api.get(`${url}`)
            setData(res.data || [])
            console.log("🚀 ~ fetchData ~ res:", res)
        } catch (error) {
            setLoading(false)
        } finally {
            setLoading(false)
        }

    }

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        fetchData()
    }, [url])


    return (
        <Select value={value} onValueChange={onValueChange}>
            <SelectTrigger className="w-full">
                <SelectValue placeholder={loading ? "Loading..." : placeholder} />
            </SelectTrigger>
            <SelectContent>
                {data && data?.map((item: Item) => (
                    <SelectItem key={item.id} value={item.id}>
                        {item.name}
                    </SelectItem>
                ))}
            </SelectContent>
        </Select>
    )
}

export default DynamicSelection