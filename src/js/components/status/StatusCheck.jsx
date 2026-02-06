import "bootstrap-icons/font/bootstrap-icons.css";

const StatusIcon = ({ value }) => {
    const isActive = Number(value) === 1;

    return (
        <span className={`btn ${isActive ? "btn-success" : "btn-danger"} btn-sm br-50 bold upper`}>
            <i className={isActive ? "bi bi-check-lg" : "bi bi-x-lg"}></i>
        </span>
    );
};

export default StatusIcon;