import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

function Register() {
  const navigate = useNavigate();

  useEffect(() => {
    navigate('/login?mode=register', { replace: true });
  }, [navigate]);

  return null;
}

export default Register;
