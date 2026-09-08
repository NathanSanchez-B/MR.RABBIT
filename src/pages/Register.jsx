import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

function Register() {
  const navigate = useNavigate();

  useEffect(() => {
    // Redirigir automáticamente a Login ya que ahora usamos autenticación única con Google
    navigate('/login', { replace: true });
  }, [navigate]);

  return null;
}

export default Register;
