package com.skillswap.server.service;

import com.skillswap.server.dto.BookingDTO;
import java.util.List;

public interface BookingService {
    BookingDTO createBooking(BookingDTO bookingDTO, Long studentId);
    BookingDTO getBookingById(Long id);
    List<BookingDTO> getBookingsByStudent(Long studentId);
    BookingDTO confirmBooking(Long id);
    BookingDTO cancelBooking(Long id);
    void deleteBooking(Long id);
}
