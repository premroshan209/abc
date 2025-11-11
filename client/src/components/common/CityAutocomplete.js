import React, { useState, useEffect, useCallback } from 'react';
import {
  TextField,
  Autocomplete,
  Box,
  Typography,
  CircularProgress
} from '@mui/material';
import { LocationOn, Flight, Train, DirectionsBus } from '@mui/icons-material';
import axios from 'axios';
import useDebounce from '../../hooks/useDebounce';

const CityAutocomplete = ({ 
  label, 
  value, 
  onChange, 
  type = 'origin',
  placeholder = 'Enter city name',
  required = false 
}) => {
  const [inputValue, setInputValue] = useState('');
  const [options, setOptions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [popularCities, setPopularCities] = useState([]);
  const [selectedOption, setSelectedOption] = useState(null);

  const debouncedSearchTerm = useDebounce(inputValue, 300);

  // Initialize selected option when value prop changes
  useEffect(() => {
    if (value && typeof value === 'string') {
      // Find the option that matches the current value
      const matchingOption = [...options, ...popularCities].find(
        option => option.city === value
      );
      
      if (matchingOption) {
        setSelectedOption(matchingOption);
        setInputValue(value);
      } else {
        // If no matching option found, create a simple one
        setSelectedOption({ city: value });
        setInputValue(value);
      }
    } else if (!value) {
      setSelectedOption(null);
      setInputValue('');
    }
  }, [value, options, popularCities]);

  // Fetch popular cities on component mount
  useEffect(() => {
    const fetchPopularCities = async () => {
      try {
        const response = await axios.get(`/api/cities/popular?type=${type}`);
        const cities = response.data.slice(0, 8);
        setPopularCities(cities);
        
        // Set initial options to popular cities
        if (options.length === 0) {
          setOptions(cities);
        }
      } catch (error) {
        console.error('Error fetching popular cities:', error);
        setPopularCities([]);
      }
    };

    fetchPopularCities();
  }, [type]);

  // Fetch city suggestions based on search query
  useEffect(() => {
    const fetchCitySuggestions = async () => {
      if (debouncedSearchTerm && debouncedSearchTerm.length >= 2) {
        setLoading(true);
        try {
          const response = await axios.get(`/api/cities/suggestions?q=${debouncedSearchTerm}&type=${type}`);
          const suggestions = response.data;
          
          // Combine suggestions with popular cities, removing duplicates
          const combinedOptions = [
            ...suggestions,
            ...popularCities.filter(popular => 
              !suggestions.some(suggestion => suggestion.city === popular.city)
            )
          ];
          
          setOptions(combinedOptions);
        } catch (error) {
          console.error('Error fetching city suggestions:', error);
          setOptions(popularCities);
        } finally {
          setLoading(false);
        }
      } else if (debouncedSearchTerm === '') {
        // Show popular cities when search is empty
        setOptions(popularCities);
      }
    };

    fetchCitySuggestions();
  }, [debouncedSearchTerm, type, popularCities]);

  const handleInputChange = useCallback((event, newInputValue, reason) => {
    // Only update input value if it's user input, not from selection
    if (reason === 'input') {
      setInputValue(newInputValue);
    }
  }, []);

  const handleChange = useCallback((event, newValue, reason) => {
    if (reason === 'selectOption' && newValue) {
      setSelectedOption(newValue);
      setInputValue(newValue.city);
      onChange(newValue.city);
    } else if (reason === 'clear' || !newValue) {
      setSelectedOption(null);
      setInputValue('');
      onChange('');
    }
  }, [onChange]);

  const getTransportIcon = (city) => {
    if (city.airport) return <Flight sx={{ fontSize: 16, color: 'primary.main' }} />;
    if (city.station) return <Train sx={{ fontSize: 16, color: 'primary.main' }} />;
    return <DirectionsBus sx={{ fontSize: 16, color: 'primary.main' }} />;
  };

  const isOptionEqualToValue = (option, value) => {
    return option && value && option.city === value.city;
  };

  return (
    <Autocomplete
      value={selectedOption}
      onChange={handleChange}
      inputValue={inputValue}
      onInputChange={handleInputChange}
      options={options}
      getOptionLabel={(option) => {
        if (typeof option === 'string') return option;
        return option?.city || '';
      }}
      isOptionEqualToValue={isOptionEqualToValue}
      loading={loading}
      filterOptions={(options) => options} // Disable client-side filtering
      autoComplete
      includeInputInList
      filterSelectedOptions
      clearOnBlur={false}
      selectOnFocus
      handleHomeEndKeys
      freeSolo={false}
      renderInput={(params) => (
        <TextField
          {...params}
          label={label}
          placeholder={placeholder}
          required={required}
          InputProps={{
            ...params.InputProps,
            endAdornment: (
              <>
                {loading ? <CircularProgress color="inherit" size={20} /> : null}
                {params.InputProps.endAdornment}
              </>
            ),
          }}
        />
      )}
      renderOption={(props, option) => {
        const { key, ...otherProps } = props;
        return (
          <Box component="li" key={key || option.city} {...otherProps}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, width: '100%' }}>
              <LocationOn sx={{ color: 'text.secondary', fontSize: 20 }} />
              <Box sx={{ flex: 1 }}>
                <Typography variant="body2">
                  {option.city}
                </Typography>
                {(option.airport || option.station) && (
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    {getTransportIcon(option)}
                    <Typography variant="caption" color="text.secondary">
                      {option.airport || option.station}
                      {option.code && ` (${option.code})`}
                    </Typography>
                  </Box>
                )}
              </Box>
              {option.count && (
                <Typography variant="caption" color="text.secondary">
                  {option.count} trips
                </Typography>
              )}
            </Box>
          </Box>
        );
      }}
      noOptionsText={
        inputValue.length < 2 
          ? "Type at least 2 characters to search" 
          : "No cities found"
      }
    />
  );
};

export default CityAutocomplete;
