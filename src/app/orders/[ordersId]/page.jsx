"use client";
import OrderDetailView from '@/components/order/OrderDetailView';
import { useParams } from 'next/navigation';

function OrderPage() {
    const params = useParams()
    return <OrderDetailView orderId={params.ordersId} />
}

export default OrderPage
