package com.mgt.security;

import io.jsonwebtoken.Claims;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;

@Service
public class AccessControlService {
    private final JdbcTemplate jdbc;
    public AccessControlService(JdbcTemplate jdbc){ this.jdbc = jdbc; }
    public int userId(Authentication auth){
        Object d=auth==null?null:auth.getDetails();
        if(d instanceof Claims c && c.get("uid") instanceof Number n) return n.intValue();
        throw new AccessDeniedException("Authenticated user id is missing");
    }
    public String role(Authentication auth){
        Object d=auth==null?null:auth.getDetails();
        if(d instanceof Claims c) return String.valueOf(c.get("role"));
        return "";
    }
    public boolean isAdmin(Authentication a){ return "Admin".equalsIgnoreCase(role(a)); }
    public boolean isOrganizer(Authentication a){ return "Organizer".equalsIgnoreCase(role(a)); }
    public boolean isAttendee(Authentication a){ return "Attendee".equalsIgnoreCase(role(a)); }
    public void requireSelfOrAdmin(Authentication a,int requestedId){ if(!isAdmin(a) && userId(a)!=requestedId) throw new AccessDeniedException("You may only change your own profile"); }
    public void requireEventOwnerOrAdmin(Authentication a,int eventId){
        if(isAdmin(a)) return;
        Integer owner=jdbc.query("SELECT organizer_id FROM events WHERE id=?",rs->rs.next()?(Integer)rs.getObject(1):null,eventId);
        if(owner==null || owner!=userId(a)) throw new AccessDeniedException("You do not own this event");
    }
    public void requireBookingOwnerOrEventOwnerOrAdmin(Authentication a,int bookingId){
        if(isAdmin(a)) return;
        var rows=jdbc.queryForList("SELECT b.user_id,e.organizer_id FROM bookings b LEFT JOIN events e ON e.id=b.event_id WHERE b.id=?",bookingId);
        if(rows.isEmpty()) throw new IllegalArgumentException("Booking not found");
        var row=rows.get(0); int uid=userId(a);
        Number bu=(Number)row.get("user_id"), eo=(Number)row.get("organizer_id");
        if((bu!=null&&bu.intValue()==uid)||(eo!=null&&eo.intValue()==uid)) return;
        throw new AccessDeniedException("You cannot manage this booking");
    }
    public void requireTicketOwner(Authentication a,int ticketId){
        if(isAdmin(a)) return;
        Integer owner=jdbc.query("SELECT user_id FROM tickets WHERE id=?",rs->rs.next()?rs.getInt(1):null,ticketId);
        if(owner==null||owner!=userId(a)) throw new AccessDeniedException("This ticket does not belong to you");
    }
}
