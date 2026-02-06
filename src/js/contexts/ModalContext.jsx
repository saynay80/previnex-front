import { createContext, useContext, useState } from "react";

const ModalContext = createContext();
export const useModal = () => useContext(ModalContext);

export const ModalProvider = ({ children }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [ModalComponent, setModalComponent] = useState(null);

    const showModal = (component) => {
        setModalComponent(() => component); // recibe componente React
        setIsOpen(true);
    };

    const closeModal = () => {
        setIsOpen(false);
        setModalComponent(null);
    };

    return (
        <ModalContext.Provider value={{ showModal, closeModal }}>
            {children}
            {isOpen && ModalComponent && <ModalComponent onClose={closeModal} />}
        </ModalContext.Provider>
    );
};
