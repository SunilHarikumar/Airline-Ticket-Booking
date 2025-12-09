import React, { useContext, useState, useEffect } from 'react';
import styled, { css } from 'styled-components/macro';
import Sheet, { SheetForm, SheetTitle, SheetFormInputs, SheetFormActions } from 'components/Sheet';
import Input from 'components/Input';
import DatePicker from 'components/DatePicker';
import Button from 'components/Button';
import { useHistory } from 'react-router-dom';
import { AppContext } from 'app';
import { BookingContext, BookingSheetWrapper } from '.';
import plural from 'utils/plural';
import { rgba } from 'utils/color';
import { SegmentedControl, SegmentedControlOption } from 'components/SegmentedControl';
import { ReactComponent as IconLocation } from 'assets/icon-location.svg';
import { ReactComponent as IconFlight } from 'assets/icon-flight.svg';

// Simplified AutocompleteInput with better styling
const AutocompleteInput = ({ value, onChange, onSelect, label, error, placeholder }) => {
  return (
    <div style={{ marginBottom: '20px' }}>
      <label style={{ display: 'block', marginBottom: '8px', color: '#fff', fontSize: '14px' }}>{label}</label>
      <input
        type="text"
        value={value || ''}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        onBlur={() => onSelect(value)}
        style={{
          width: '100%',
          padding: '12px',
          height: '25PX',
          borderRadius: '8px',
          border: `1px solid ${error ? '#ff6b6b' : '#ccc'}`,
          backgroundColor: '#2a2b38',
          color: '#fff',
          fontSize: '16px',
          outline: 'none',
          transition: 'border-color 0.3s ease',
        }}
      />
      {error && <div style={{ color: '#ff6b6b', fontSize: '12px', marginTop: '8px' }}>{error}</div>}
    </div>
  );
};

const BookingDetailsInput = (props) => (
  <AutocompleteInput
    {...props}
    style={{ gridColumn: 2 }}
  />
);

export default function BookingDetails(props) {
  const { bookingDetails, dispatch } = useContext(AppContext);
  const { status, direction, handleScroll } = useContext(BookingContext);
  const { from, to, passengers, departureDate, returnDate, oneWay } = bookingDetails;
  const [errors, setErrors] = useState([]);
  const history = useHistory();
  const [fromValue, setFromValue] = useState(from || '');
  const [toValue, setToValue] = useState(to || '');
  const [locationData, setLocationData] = useState([]);

  useEffect(() => {
    // Fetch or set location data here
    setLocationData([
      { city: 'New York', code: 'NYC' },
      { city: 'Los Angeles', code: 'LAX' },
      // Add more locations as needed
    ]);
  }, []);

  const maxPassengers = 16;
  const maxPassengersArray = [];
  for (let i = 0; i < maxPassengers; i++) {
    maxPassengersArray.push({
      value: i + 1,
      text: plural('passenger', i + 1),
    });
  }

  const handleChange = (value, key) => {
    console.log(`handleChange: key=${key}, value=`, value); // Debugging
    const newErrors = errors.filter(error => error !== key);
    setErrors(newErrors);

    dispatch({
      type: 'setBookingDetails',
      value: { ...bookingDetails, [key]: value },
    });
  };

  const handleFromChange = (value) => {
    console.log('From value changed:', value); // Debugging
    setFromValue(value);
  };

  const handleToChange = (value) => {
    console.log('To value changed:', value); // Debugging
    setToValue(value);
  };

  const handleSubmit = () => {
    const errorList = [];

    if (!departureDate) errorList.push('departureDate');
    if (!returnDate && !oneWay) errorList.push('returnDate');
    if (!from) errorList.push('from');

    setErrors(errorList);

    console.log("Errors:", errorList); // Debugging
    if (errorList.length) return;

    console.log("Navigating to /booking/flights"); // Debugging
    history.push('/booking/flights');

    const passengerArray = [];
    for (let i = 0; i < passengers - 1; i++) {
      passengerArray.push({
        email: '',
        id: `passenger-${i}-${new Date().getTime()}`,
      });
    }

    dispatch({ type: 'setPassengerData', value: passengerArray });
  };

  const handleDateChange = (value, order) => {
    const newErrors = errors.filter(error => error !== 'departureDate' && error !== 'returnDate');
    setErrors(newErrors);

    if (oneWay) {
      dispatch({
        type: 'setBookingDetails',
        value: { ...bookingDetails, departureDate: value },
      });
    } else if (order === 'last') {
      const rangeValue = value[1] ? value : [departureDate, value];
      dispatch({
        type: 'setBookingDetails',
        value: { ...bookingDetails, departureDate: rangeValue[0], returnDate: rangeValue[1] },
      });
    } else if (order === 'first') {
      const rangeValue = value[0] ? value : [value, returnDate];
      dispatch({
        type: 'setBookingDetails',
        value: { ...bookingDetails, departureDate: rangeValue[0], returnDate: rangeValue[1] },
      });
    }
  };

  return (
    <BookingSheetWrapper
      status={status}
      transitionDirection={direction}
      offset={140}
      onScroll={handleScroll}
      {...props}
    >
      <BookingDetailsLocation>
        <BookingDetailsLocationIcon isFrom>
          <IconLocation />
        </BookingDetailsLocationIcon>
        <BookingDetailsLocationIcon>
          <IconFlight />
        </BookingDetailsLocationIcon>
        <BookingDetailsInput
          showSuggestions
          label="From"
          spellCheck={false}
          matchKey="city"
          data={locationData || []}
          value={fromValue || ''}
          error={errors.includes('from') ? 'Please enter a location' : undefined}
          onSelect={value => handleChange(value, 'from')}
          onChange={handleFromChange}
        />
        <BookingDetailsInput
          showSuggestions
          label="To"
          spellCheck={false}
          matchKey="city"
          data={locationData || []}
          value={toValue === 'Anywhere' ? '' : toValue || ''}
          placeholder="Anywhere"
          onSelect={value => handleChange(value, 'to')}
          onChange={handleToChange}
        />
      </BookingDetailsLocation>
      <Sheet shrinkable>
        <SheetForm autoComplete="off" method="post">
          <SheetFormInputs>
            <SegmentedControl value={oneWay ? 'One way' : 'Roundtrip'}>
              <SegmentedControlOption value="Roundtrip" onClick={() => handleChange(false, 'oneWay')} />
              <SegmentedControlOption value="One way" onClick={() => handleChange(true, 'oneWay')} />
            </SegmentedControl>
            <BookingDetailsInputGroup grouped={!oneWay}>
              <DatePicker
                first={!oneWay}
                required
                readOnly
                label="Departure"
                selectRange={!oneWay}
                height='25px'
                value={oneWay ? departureDate : [departureDate, returnDate]}
                error={errors.includes('departureDate') && 'Select a date'}
                onChange={value => handleDateChange(value, oneWay ? null : 'first')}
                minDate={new Date()}
              >
                <DetailsDateTitle>
                  <SheetTitle>
                    {oneWay ? 'Select a departure date' : 'Select a departure & return date'}
                  </SheetTitle>
                </DetailsDateTitle>
              </DatePicker>
              {!oneWay &&
                <DatePicker
                  last
                  required
                  readOnly
                  selectRange
                  label="Return"
                  align="right"
                  value={[departureDate, returnDate]}
                  error={errors.includes('returnDate') && 'Select a date'}
                  onChange={value => handleDateChange(value, 'last')}
                  activeStartDate={departureDate || new Date()}
                  minDate={departureDate || new Date()}
                >
                  <DetailsDateTitle>
                    <SheetTitle>Select a departure & return date</SheetTitle>
                  </DetailsDateTitle>
                </DatePicker>
              }
            </BookingDetailsInputGroup>
            <Input
              label="Passengers"
              as="select"
              value={passengers}
              onChange={event => handleChange(event.target.value, 'passengers')}
              style={{
                width: '100%',
                padding: '12px',
                borderRadius: '8px',
                border: '1px solid #ccc',
                backgroundColor: '#2a2b38',
                color: '#fff',
                fontSize: '16px',
                outline: 'none',
                transition: 'border-color 0.3s ease',
              }}
            >
              {maxPassengersArray.map(({ value, text }) =>
                <option key={value} value={value}>{text}</option>
              )}
            </Input>
          </SheetFormInputs>
          <SheetFormActions>
            <Button primary large type="button" onClick={handleSubmit}>
              Continue
            </Button>
          </SheetFormActions>
        </SheetForm>
      </Sheet>
    </BookingSheetWrapper>
  );
}

const BookingDetailsInputGroup = styled.div`
  display: grid;
  grid-template-columns: ${props => props.grouped ? '1fr 1fr' : '100%'};
  gap: 20px;
  margin-bottom: 20px;
`;

const BookingDetailsLocation = styled.div`
  position: relative;
  display: grid;
  grid-template-columns: 24px 1fr;
  grid-gap: 10px;
  margin-bottom: 30px;
  padding-right: ${props => props.theme.sheetPadding}px;
  margin-top: -30px; /* Move inputs higher */

  @media (max-width: 320px) {
    padding-right: 16px;
  }
`;


const BookingDetailsLocationIcon = styled.div`
  grid-column: 1;
  grid-row: ${props => props.isFrom ? 1 : 2};
  color: ${props => props.theme.colorWhite};
  display: flex;
  flex-direction: column;
  align-items: center;

  ${props => props.isFrom && css`
    &::after {
      content: '';
      height: 10%;
      border-left: 2px dashed ${props => rgba(props.theme.colorWhite, 0.5)};
      flex: 1 1 auto;
      position: relative;
      top: 6px;
    }
  `}

  svg {
    position: relative;
    top: -3px;
    flex: 0 0 auto;
  }
`;

const DetailsDateTitle = styled.div`
  margin-bottom: 20px;

  @media (max-width: 340px) {
    margin-bottom: 10px;
  }
`;