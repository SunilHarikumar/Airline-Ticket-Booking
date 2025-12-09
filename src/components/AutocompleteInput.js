import React, { useMemo, useState, memo, useRef, useEffect } from 'react';
import styled from 'styled-components/macro';
import {
  Combobox,
  ComboboxInput,
  ComboboxList,
  ComboboxOption,
  ComboboxPopover,
} from '@reach/combobox';
import Input from 'components/Input';
import { useThrottle } from 'hooks';
import { rgba } from 'utils/color';

function AutocompleteInput({
  value,
  data,
  matchKey,
  onChange,
  onSelect,
  className,
  style,
  showSuggestions,
  renderOption,
  limit,
  ...props
}) {
  const results = useMatch(value, data, matchKey);
  const [interacted, setInteracted] = useState(false);
  const [typed, setTyped] = useState(false);
  const suggestionsVisible = showSuggestions && interacted && value !== '';
  const inputRef = useRef();
  const popoverRef = useRef(null);

  useEffect(() => {
    // Delay measuring popover's position, only do so when it's rendered
    if (suggestionsVisible && popoverRef.current) {
      const popoverRect = popoverRef.current.getBoundingClientRect();

      // Check if popoverRect.top is available to prevent errors
      if (!popoverRect.top) {
        console.warn('Popover position could not be read. Ensure it is rendered before measuring.');
      }
    }
  }, [suggestionsVisible]); // Only run the effect when suggestions are visible

  const handleInputChange = event => {
    setTyped(true);
    onChange(event.target.value);
  };

  const handleSelect = value => {
    // Prevent focus shifting and force an update to onChange
    requestAnimationFrame(() => onChange(value)); // Ensures value is updated in parent component
    onSelect(value);  // Trigger the passed `onSelect` prop function with selected value
    setTyped(false);  // Reset the typed state
  };



  const renderResults = resultData => {
    if (!resultData || resultData.length === 0) return null; // Don't render if no results
    return (
      <AutoCompletePopover ref={popoverRef} as={ComboboxPopover}>
        <AutoCompleteList as={ComboboxList}>
          {resultData.slice(0, limit).map((result, index) => (
            <AutoCompleteOption as={ComboboxOption} key={index} value={result[matchKey]}>
              {renderOption ? renderOption(result) : result[matchKey]}
            </AutoCompleteOption>
          ))}
        </AutoCompleteList>
      </AutoCompletePopover>
    );
  };

  return (
    <Combobox
      onSelect={handleSelect}
      className={className}
      openOnFocus={showSuggestions}
      style={style}
    >
      <Input
        as={ComboboxInput}
        ref={inputRef}
        onChange={handleInputChange}
        onFocus={() => setInteracted(true)}
        value={value || ''} // Ensure value is a string
        {...props}
      />
      {typed && results.length > 0 && renderResults(results)}
      {suggestionsVisible && results.length === 0 && renderResults(data)} {/* Empty state */}
    </Combobox>
  );
}

AutocompleteInput.defaultProps = {
  matchKey: 'value',
  limit: 5,
  onSelect: () => { },
};

function useMatch(term, data, key = 'value') {
  let throttledTerm = useThrottle(term, 100);
  return useMemo(() => {
    if (!term.trim()) return []; // Return empty if term is empty
    return data.filter(item =>
      item[key]?.toLowerCase().includes(term.toLowerCase())
    );
  }, [throttledTerm, data, key]);
}

const AutoCompletePopover = styled.div`
  box-shadow: ${props => props.theme.shadowPopover};
  padding: 10px;
  border-radius: ${props => props.theme.borderRadius}px;
  background-color: ${props => props.theme.colorSurface};
`;

const AutoCompleteList = styled.ul`
  list-style-type: none;
  margin: 0;
  padding: 0;
  display: grid;
  grid-gap: 2px;
`;

const AutoCompleteOption = styled.li`
  padding: 10px 8px;
  cursor: pointer;
  border-radius: ${props => props.theme.borderRadius}px;
  transition: background 0.3s ease, box-shadow 0.3s ease;
  font-size: 14px;

  &:hover,
  &:focus,
  &[aria-selected="true"] {
    background-color: ${props => rgba(props.theme.colorText, 0.08)};
  }

  &:focus {
    outline: none;
    box-shadow: 0 0 0 3px ${props => rgba(props.theme.colorText, 0.2)};
  }
`;

export default memo(AutocompleteInput);
