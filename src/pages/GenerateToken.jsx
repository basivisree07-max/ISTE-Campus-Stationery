import { useNavigate } from 'react-router-dom';
import TokenForm from '../components/TokenForm';
import { QUEUE_STATUSES } from '../data/sampleQueue';
import {
  generateNextTokenNumber,
  loadQueue,
  saveActiveToken,
  saveQueue,
} from '../services/queueStorage';

export default function GenerateToken() {
  const navigate = useNavigate();

  const handleTokenSubmit = (formData) => {
    const currentQueue = loadQueue();
    const tokenNumber = generateNextTokenNumber(currentQueue);

    const newToken = {
      id: `tok-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      tokenNumber,
      studentName: formData.studentName,
      studentId: formData.studentId,
      department: formData.department,
      yearOfStudy: formData.yearOfStudy,
      serviceType: formData.serviceType,
      description: formData.description,
      status: QUEUE_STATUSES.WAITING,
      createdAt: new Date().toISOString(),
    };

    const updatedQueue = [...currentQueue, newToken];
    saveQueue(updatedQueue);
    saveActiveToken(newToken.id);

    navigate('/my-token', { state: { justCreated: true } });
  };

  return (
    <div>
      <h1>Generate Token</h1>
      <p className="page-subtitle">
        Fill in your student details and select the stationery or print service you need.
      </p>

      <TokenForm onSubmitToken={handleTokenSubmit} />
    </div>
  );
}
