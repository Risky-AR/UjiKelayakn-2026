import { useNavigate } from 'react-router-dom';

export default function BackButton({ to, label = 'Kembali' }) {
  const navigate = useNavigate();

  const handleBack = () => {
    if (to) {
      navigate(to);
      return;
    }

    if (window.history.length > 1) {
      navigate(-1);
      return;
    }

    navigate('/');
  };

  return (
    <button className="back-button" onClick={handleBack} type="button">
      <span aria-hidden="true">&lt;</span>
      {label}
    </button>
  );
}
