
import { useEffect, useState } from 'react';
import { useResponsive } from '@/layouts/ResponsiveLayout';
import { usePreregistrationConfig } from './formConfig';
import { useNavigate } from 'react-router-dom';
import Logo from '@/components/shared/Logo';
import DynamicForm from '@/components/forms/DynamicForm';
import SweetAlert from '@/components/sweet/SweetAlert';

const AnimatedCartWithProducts = () => (
  <div className="cart-animation-container">
    <div className="original-cart animated-cart">
      <Logo />
    </div>
    <div className="products-container">
      <div className="product product-1">
        <i className="bi bi-box"></i>
      </div>
      <div className="product product-2">
        <i className="bi bi-bag"></i>
      </div>
      <div className="product product-3">
        <i className="bi bi-basket"></i>
      </div>
      <div className="product product-4">
        <i className="bi bi-gift"></i>
      </div>
    </div>
  </div>
);

const MobileAnimatedProducts = () => (
  <div className="products-container">
    <div className="product product-1">
      <i className="bi bi-box"></i>
    </div>
    <div className="product product-2">
      <i className="bi bi-bag"></i>
    </div>
    <div className="product product-3">
      <i className="bi bi-basket"></i>
    </div>
    <div className="product product-4">
      <i className="bi bi-gift"></i>
    </div>
  </div>
);

function PreregistrationPage() {
  const [pageConfig, setPageConfig] = useState(null);

  const { width } = useResponsive();
  const isMobile = width <= 768;
  const navigate = useNavigate();

  const handleSubmitSuccess = (response) => {
    

    const success = response?.status || response?.data?.status;

    if (!success) {
      SweetAlert('error', {
        title: 'Error',
        text: response.message || response?.data?.message || "Error desconocido",
      });
    } else {
      SweetAlert('success', {
        title: '¡Registro exitoso!',
        text: 'Serás redirigido al login.',
      }).then(() => {
        navigate("/login", { replace: true }); 
      });
    }
  };

  useEffect(() => {
    (async () => {
      const config = await usePreregistrationConfig();
      setPageConfig(config);
    })();
  }, []);

  return (
    <div>
      <link
        rel="stylesheet"
        href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.min.css"
      />
      <div className="custom-background"></div>
      <div className="d-flex vh-100 w-100 justify-content-center align-items-center px-3">
        <div className="container bg-white rounded-4 p-0 row w-100 max-w-6xl overflow-hidden d-flex">
          <div
            className={`login-left ${isMobile ? 'w-100' : 'col-md-6'} d-flex flex-column justify-content-center align-items-center`}>
            <div className="logo-wrapper rounded shadow-sm p-4 d-flex justify-content-center align-items-center w-100 h-100">
              <AnimatedCartWithProducts />
            </div>
          </div>
          <div
            className={`login-right ${isMobile ? 'w-100 align-items-start' : 'col-md-6 align-items-center'} p-5 d-flex flex-column justify-content-center overflow-y-auto`}>
            {isMobile && <MobileAnimatedProducts />}
            <h2 className="text-dark fw-bold text-center mb-2 upper w-100 br-10 p-2 text-primary">
              {pageConfig?.texts?.title}
            </h2>
            <p className="text-dark text-center w-100 text-sw">{pageConfig?.texts?.subtitle}</p>

            <DynamicForm
              fields={pageConfig?.form?.fields}
              endpoint={'/pre-registers/create'}
              buttons={pageConfig?.form?.buttons}
              onSubmitSuccess={handleSubmitSuccess}
              showAlertAfterSend={false}
            />

            <p className="text-dark text-center w-100 text-sw mt-3">
              {pageConfig?.texts?.hasAccount + ' '}
              <span
                className="text-primary fw-bold"
                style={{ cursor: "pointer", textDecoration: "underline" }}
                onClick={() => {
                  navigate("/login", { replace: true });
                }}
              >
                {pageConfig?.texts?.loginText}
              </span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default PreregistrationPage;
