import moment from 'moment';

export const formatDate = (date, format = 'DD MMM YYYY') => {
  return moment(date).format(format);
};

export const formatTime = (time) => {
  return moment(time, 'HH:mm').format('hh:mm A');
};

export const formatDateTime = (date, time) => {
  return moment(`${date} ${time}`).format('DD MMM YYYY, hh:mm A');
};

export const calculateDuration = (departureDate, departureTime, arrivalDate, arrivalTime) => {
  const start = moment(`${departureDate} ${departureTime}`);
  const end = moment(`${arrivalDate} ${arrivalTime}`);
  const duration = moment.duration(end.diff(start));
  
  const hours = Math.floor(duration.asHours());
  const minutes = duration.minutes();
  
  return `${hours}h ${minutes}m`;
};

export const isDateInPast = (date) => {
  return moment(date).isBefore(moment(), 'day');
};

export const getMinBookingDate = () => {
  return moment().format('YYYY-MM-DD');
};

export const getMaxBookingDate = () => {
  return moment().add(90, 'days').format('YYYY-MM-DD');
};
