import { useNavigate } from 'react-router-dom';
import TokenForm from '../components/TokenForm';
import { generateNextTokenNumber, loadQueue, saveActiveToken, saveQueue } from '../services/queueStorage';

export default function GenerateToken() {
  const navigate = useNavigate();
  const handleTokenSubmit = (formData) => {
    const queue = loadQueue();
    if (queue.some((item) => item.studentId.toLowerCase() === formData.studentId.toLowerCase() && item.status !== 'Completed')) {
      window.alert('This student ID already has an active token. Check My Token or the queue.'); return;
    }
    const token = { ...formData, priorityApproved: false, id: globalThis.crypto?.randomUUID?.() || `tok-${Date.now()}`, tokenNumber: generateNextTokenNumber(queue), status: 'Waiting', createdAt: new Date().toISOString() };
    saveQueue([...queue, token]); saveActiveToken(token.id); navigate('/my-token');
  };
  return <section className="page-narrow"><h1>Generate Token</h1><p>Fill in your student details and select the service you need.</p><TokenForm onSubmitToken={handleTokenSubmit} /></section>;
}
