import { Injectable, NgZone } from '@angular/core';
import { Subscription } from 'rxjs';
import { LanguageService } from './language.service';

@Injectable({ providedIn: 'root' })
export class AutoTranslateService {
  private observer?: MutationObserver;
  private subscription?: Subscription;
  private nodeOriginal = new WeakMap<Text, string>();
  private attrOriginal = new WeakMap<Element, Map<string, string>>();
  private nodeApplied = new WeakMap<Text, string>();
  private attrApplied = new WeakMap<Element, Map<string, string>>();

  private readonly dictionary: Record<string, string> = {
    'Ayojon': 'আয়োজন', 'Smart Event Management': 'স্মার্ট ইভেন্ট ম্যানেজমেন্ট',
    'Event Management': 'ইভেন্ট ব্যবস্থাপনা', 'Admin access': 'অ্যাডমিন প্রবেশাধিকার',
    'Dashboard': 'ড্যাশবোর্ড', 'Overview': 'সারসংক্ষেপ', 'Management': 'ব্যবস্থাপনা',
    'Operations': 'কার্যক্রম', 'Finance': 'অর্থ ব্যবস্থাপনা', 'Advanced': 'উন্নত সুবিধা', 'System': 'সিস্টেম',
    'Users': 'ব্যবহারকারী', 'Events': 'ইভেন্টসমূহ', 'Vendors': 'সেবাদাতা', 'Bookings': 'বুকিংসমূহ',
    'Payments': 'পেমেন্টসমূহ', 'Reviews': 'পর্যালোচনা', 'Settings': 'সেটিংস', 'Profile': 'প্রোফাইল',
    'My Profile': 'আমার প্রোফাইল', 'My Tickets': 'আমার টিকিট', 'Logout': 'লগআউট',
    'Venues': 'ভেন্যু', 'Tickets': 'টিকিট', 'Guests': 'অতিথি', 'Staff & Tasks': 'কর্মী ও কাজ',
    'Schedules': 'সময়সূচি', 'Budget': 'বাজেট', 'Sponsors': 'স্পনসর', 'Marketing': 'প্রচার',
    'Safety': 'নিরাপত্তা', 'Catering': 'খাবার ব্যবস্থাপনা', 'Transport': 'পরিবহন',
    'Certificates': 'সনদপত্র', 'Help Desk': 'সহায়তা কেন্দ্র', 'Lost & Found': 'হারানো ও প্রাপ্তি',
    'Advanced Hub': 'উন্নত সুবিধা কেন্দ্র', 'Finance & Commission': 'অর্থ ও কমিশন',
    'Create Account': 'অ্যাকাউন্ট তৈরি করুন', 'Create an account': 'একটি অ্যাকাউন্ট তৈরি করুন',
    'Create an attendee account or apply as an organizer': 'অংশগ্রহণকারী অ্যাকাউন্ট তৈরি করুন অথবা আয়োজক হিসেবে আবেদন করুন',
    'Login': 'লগইন', 'Signing in...': 'লগইন হচ্ছে...', 'Forgot password?': 'পাসওয়ার্ড ভুলে গেছেন?',
    'New here?': 'নতুন ব্যবহারকারী?', 'Remembered password?': 'পাসওয়ার্ড মনে পড়েছে?',
    'Reset Password': 'পাসওয়ার্ড পুনঃনির্ধারণ', 'OTP will be sent to your email': 'আপনার ইমেইলে ওটিপি পাঠানো হবে',
    'Send OTP': 'ওটিপি পাঠান', 'Resend': 'পুনরায় পাঠান', 'Please wait...': 'অনুগ্রহ করে অপেক্ষা করুন...',
    'Email': 'ইমেইল', 'Password': 'পাসওয়ার্ড', 'New Password': 'নতুন পাসওয়ার্ড',
    'Current Password': 'বর্তমান পাসওয়ার্ড', 'Confirm Password': 'পাসওয়ার্ড নিশ্চিত করুন',
    'Change Password': 'পাসওয়ার্ড পরিবর্তন', 'Full Name': 'পূর্ণ নাম', 'Name': 'নাম', 'Phone': 'ফোন',
    'Role': 'ভূমিকা', 'Status': 'অবস্থা', 'Joined': 'যোগদানের তারিখ', 'Joined Date': 'যোগদানের তারিখ',
    'Organizer': 'আয়োজক', 'Attendee': 'অংশগ্রহণকারী', 'Admin': 'অ্যাডমিন',
    'Organizer accounts require administrator approval. Admin accounts cannot be self-registered.': 'আয়োজক অ্যাকাউন্টে প্রশাসকের অনুমোদন প্রয়োজন। নিজে থেকে অ্যাডমিন অ্যাকাউন্ট তৈরি করা যাবে না।',
    'Manage account details and profile photo': 'অ্যাকাউন্টের তথ্য ও প্রোফাইল ছবি পরিচালনা করুন',
    'Your role and account status are controlled by the administrator. Name, email, phone and photo can be updated here.': 'আপনার ভূমিকা ও অ্যাকাউন্টের অবস্থা প্রশাসক নিয়ন্ত্রণ করেন। এখানে নাম, ইমেইল, ফোন ও ছবি হালনাগাদ করা যাবে।',
    'JPG, PNG or WEBP · Maximum 3 MB': 'JPG, PNG অথবা WEBP · সর্বোচ্চ ৩ এমবি',
    'Join date cannot be changed.': 'যোগদানের তারিখ পরিবর্তন করা যাবে না।',
    'Save Changes': 'পরিবর্তন সংরক্ষণ করুন', 'Update Profile': 'প্রোফাইল হালনাগাদ করুন', 'Upload Photo': 'ছবি আপলোড করুন',
    'Search': 'খুঁজুন', 'Sort by': 'সাজানোর ধরন', 'All': 'সব', 'All roles': 'সব ভূমিকা',
    'All statuses': 'সব অবস্থা', 'Clear filters': 'ফিল্টার মুছুন', 'Loading...': 'লোড হচ্ছে...',
    'Actions': 'কার্যক্রম', 'Action': 'কার্যক্রম', 'View': 'দেখুন', 'Edit': 'সম্পাদনা', 'Delete': 'মুছুন',
    'Add New': 'নতুন যোগ করুন', '+ Add New': '+ নতুন যোগ করুন', 'Cancel': 'বাতিল', 'Close': 'বন্ধ করুন',
    'Save': 'সংরক্ষণ', 'Update': 'হালনাগাদ', 'Submit': 'জমা দিন', 'Next': 'পরবর্তী', 'Prev': 'পূর্ববর্তী',
    'Previous': 'পূর্ববর্তী', 'Confirm': 'নিশ্চিত করুন', 'Approve': 'অনুমোদন', 'Reject': 'প্রত্যাখ্যান',
    'Active': 'সক্রিয়', 'Inactive': 'নিষ্ক্রিয়', 'Pending': 'অপেক্ষমাণ', 'Approved': 'অনুমোদিত',
    'Rejected': 'প্রত্যাখ্যাত', 'Completed': 'সম্পন্ন', 'Cancelled': 'বাতিল', 'Confirmed': 'নিশ্চিত',
    'Success': 'সফল', 'Failed': 'ব্যর্থ', 'Draft': 'খসড়া', 'Published': 'প্রকাশিত', 'Ongoing': 'চলমান',
    'Upcoming': 'আসন্ন', 'Checked In': 'প্রবেশ সম্পন্ন', 'Refunded': 'ফেরত দেওয়া হয়েছে',
    'No users found.': 'কোনো ব্যবহারকারী পাওয়া যায়নি।', 'No events found.': 'কোনো ইভেন্ট পাওয়া যায়নি।',
    'No vendors found.': 'কোনো সেবাদাতা পাওয়া যায়নি।', 'No bookings found.': 'কোনো বুকিং পাওয়া যায়নি।',
    'No payments found.': 'কোনো পেমেন্ট পাওয়া যায়নি।', 'No reviews found.': 'কোনো পর্যালোচনা পাওয়া যায়নি।',
    'No records yet': 'এখনও কোনো তথ্য নেই', 'No tickets yet.': 'এখনও কোনো টিকিট নেই।',
    'No refund requests.': 'কোনো টাকা ফেরতের আবেদন নেই।', 'Create the first record for this module.': 'এই মডিউলে প্রথম তথ্যটি যোগ করুন।',
    'Loading users...': 'ব্যবহারকারী লোড হচ্ছে...', 'Loading events...': 'ইভেন্ট লোড হচ্ছে...',
    'Loading vendors...': 'সেবাদাতা লোড হচ্ছে...', 'Loading bookings...': 'বুকিং লোড হচ্ছে...',
    'Loading finance data...': 'আর্থিক তথ্য লোড হচ্ছে...', 'Loading reviews...': 'পর্যালোচনা লোড হচ্ছে...',
    'Loading settings...': 'সেটিংস লোড হচ্ছে...', 'Loading records...': 'তথ্য লোড হচ্ছে...',
    'Title': 'শিরোনাম', 'Title *': 'শিরোনাম *', 'Category': 'ধরন', 'Category *': 'ধরন *',
    'Location': 'স্থান', 'Location *': 'স্থান *', 'Location / Gate / Zone': 'স্থান / গেট / জোন',
    'Capacity': 'ধারণক্ষমতা', 'Capacity *': 'ধারণক্ষমতা *', 'Capacity / Quantity': 'ধারণক্ষমতা / পরিমাণ',
    'Amount': 'পরিমাণ', 'Amount (BDT)': 'পরিমাণ (টাকা)', 'Price (BDT)': 'মূল্য (টাকা)',
    'Date': 'তারিখ', 'Date *': 'তারিখ *', 'Start date': 'শুরুর তারিখ', 'End date': 'শেষ তারিখ',
    'Time': 'সময়', 'Details': 'বিস্তারিত', 'Details / Checklist / Notes': 'বিস্তারিত / যাচাই তালিকা / নোট',
    'Contact': 'যোগাযোগ', 'Responsible person / owner': 'দায়িত্বপ্রাপ্ত ব্যক্তি / মালিক',
    'Event': 'ইভেন্ট', 'Event Name *': 'ইভেন্টের নাম *', 'Related event': 'সংশ্লিষ্ট ইভেন্ট',
    'Event type': 'ইভেন্টের ধরন', 'Select category': 'ধরন নির্বাচন করুন', 'Select...': 'নির্বাচন করুন...',
    'General': 'সাধারণ', 'City': 'শহর', 'Vendor Name': 'সেবাদাতার নাম', 'Add Vendor': 'সেবাদাতা যোগ করুন',
    'Edit Vendor': 'সেবাদাতা সম্পাদনা', 'Add New Vendor': 'নতুন সেবাদাতা যোগ করুন',
    'User': 'ব্যবহারকারী', 'Type': 'ধরন', 'Method': 'পদ্ধতি', 'Txn ID': 'লেনদেন আইডি',
    'Rating': 'রেটিং', 'Comment': 'মন্তব্য', 'Reason': 'কারণ', 'Gate': 'গেট', 'Seats': 'আসন',
    'QR Token': 'কিউআর টোকেন', 'QR token': 'কিউআর টোকেন', 'Validate & Check in': 'যাচাই ও প্রবেশ নিশ্চিত করুন',
    'Secure QR Check-in': 'নিরাপদ কিউআর প্রবেশ যাচাই',
    'Duplicate, invalid and already-used ticket detection is handled by the backend.': 'একই, অবৈধ ও পূর্বে ব্যবহৃত টিকিট শনাক্তকরণ ব্যাকএন্ড থেকে নিয়ন্ত্রিত হয়।',
    'Refund Requests': 'টাকা ফেরতের আবেদন', 'Refunds': 'টাকা ফেরত', 'Ticket Sales': 'টিকিট বিক্রি',
    'Gross': 'মোট আদায়', 'Gross collected': 'মোট সংগৃহীত', 'Platform commission': 'প্ল্যাটফর্ম কমিশন',
    'Organizer payable': 'আয়োজককে প্রদেয়', 'Pending collection': 'অপেক্ষমাণ আদায়', 'Commission': 'কমিশন',
    'Payment collection, platform earnings and organizer settlement': 'পেমেন্ট আদায়, প্ল্যাটফর্ম আয় ও আয়োজক নিষ্পত্তি',
    'Gross minus platform commission': 'মোট আদায় থেকে প্ল্যাটফর্ম কমিশন বাদ',
    'Calculation:': 'হিসাব:', 'Platform Fee (%)': 'প্ল্যাটফর্ম ফি (%)', 'Currency': 'মুদ্রা',
    'Payment Rules': 'পেমেন্ট নীতিমালা', 'Payment Enabled': 'পেমেন্ট চালু', 'Booking Enabled': 'বুকিং চালু',
    'Review Enabled': 'পর্যালোচনা চালু', 'Auto Confirm Bookings': 'বুকিং স্বয়ংক্রিয়ভাবে নিশ্চিত করুন',
    'Cancellation Window (hours)': 'বাতিলের সময়সীমা (ঘণ্টা)', 'Support Email': 'সহায়তা ইমেইল',
    'Support Phone': 'সহায়তা ফোন', 'Site Name': 'সাইটের নাম', 'System Settings': 'সিস্টেম সেটিংস',
    'Control booking, payment, review and support settings': 'বুকিং, পেমেন্ট, পর্যালোচনা ও সহায়তা সেটিংস নিয়ন্ত্রণ করুন',
    'Customers can request event bookings.': 'গ্রাহক ইভেন্ট বুকিংয়ের আবেদন করতে পারবেন।',
    'Customers can pay after booking approval.': 'বুকিং অনুমোদনের পর গ্রাহক পেমেন্ট করতে পারবেন।',
    'Customers can review completed events.': 'গ্রাহক সম্পন্ন ইভেন্টের পর্যালোচনা দিতে পারবেন।',
    'New booking requests become confirmed automatically.': 'নতুন বুকিং আবেদন স্বয়ংক্রিয়ভাবে নিশ্চিত হবে।',
    'Smart Event Planner': 'স্মার্ট ইভেন্ট পরিকল্পনাকারী', 'Generate Plan': 'পরিকল্পনা তৈরি করুন',
    'Estimated budget:': 'আনুমানিক বাজেট:', 'Workflow': 'কার্যপ্রবাহ', 'User Flow': 'ব্যবহারকারী প্রবাহ',
    'Advanced Event Operations': 'উন্নত ইভেন্ট কার্যক্রম',
    'Tickets, QR check-in, refunds, reports, audit, AI planning and integrations': 'টিকিট, কিউআর প্রবেশ, টাকা ফেরত, প্রতিবেদন, অডিট, এআই পরিকল্পনা ও সমন্বয়',
    'Audit Trail': 'অডিট ইতিহাস', 'Entity': 'সত্তা', 'IP': 'আইপি', 'Service': 'সেবা',
    'Messaging': 'বার্তা ব্যবস্থা', 'Maps': 'মানচিত্র', 'Offline QR': 'অফলাইন কিউআর',
    'Complete the operational information below.': 'নিচের কার্যক্রম সম্পর্কিত তথ্য পূরণ করুন।',
    'Search by title, category, owner, event or location...': 'শিরোনাম, ধরন, মালিক, ইভেন্ট বা স্থান দিয়ে খুঁজুন...',
    'User or event...': 'ব্যবহারকারী অথবা ইভেন্ট...', 'Search users...': 'ব্যবহারকারী খুঁজুন...',
    'Search events...': 'ইভেন্ট খুঁজুন...', 'Search vendors...': 'সেবাদাতা খুঁজুন...',
    'Your name': 'আপনার নাম', '6 digit OTP': '৬ সংখ্যার ওটিপি',
    'Page': 'পৃষ্ঠা', 'of': 'এর মধ্যে', 'total': 'মোট', 'found': 'পাওয়া গেছে',
    'booking': 'বুকিং', 'bookings': 'বুকিং', 'record': 'তথ্য', 'records': 'তথ্য',
    'User Name': 'ব্যবহারকারীর নাম', 'Event Date': 'ইভেন্টের তারিখ', 'Total': 'মোট',
    'Notification': 'বিজ্ঞপ্তি', 'Notifications': 'বিজ্ঞপ্তিসমূহ', 'Mark all as read': 'সব পড়া হয়েছে হিসেবে চিহ্নিত করুন',
    'Mail service': 'মেইল সেবা', 'Configured': 'কনফিগার করা', 'Not configured': 'কনফিগার করা হয়নি',

    'SMART EVENT OPERATIONS': 'স্মার্ট ইভেন্ট কার্যক্রম',
    'Venue Management': 'ভেন্যু ব্যবস্থাপনা',
    'Venue profiles, facilities, packages, availability and booking readiness.': 'ভেন্যুর প্রোফাইল, সুযোগ-সুবিধা, প্যাকেজ, প্রাপ্যতা ও বুকিং প্রস্তুতি পরিচালনা করুন।',
    'Ticketing & QR Access': 'টিকিট ও কিউআর প্রবেশব্যবস্থা',
    'Ticket categories, capacity, pricing, sales windows and gate rules.': 'টিকিটের ধরন, ধারণক্ষমতা, মূল্য, বিক্রয়ের সময়সীমা ও গেটের নিয়ম পরিচালনা করুন।',
    'Guest & Invitation': 'অতিথি ও আমন্ত্রণ',
    'RSVP, guest groups, table or zone allocation and special requirements.': 'উপস্থিতি নিশ্চিতকরণ, অতিথি দল, টেবিল বা জোন বরাদ্দ এবং বিশেষ প্রয়োজন পরিচালনা করুন।',
    'Staff & Task Operations': 'কর্মী ও কাজ পরিচালনা',
    'Assign event teams, responsibilities, shifts, deadlines and attendance.': 'ইভেন্ট দল, দায়িত্ব, শিফট, সময়সীমা ও উপস্থিতি নির্ধারণ করুন।',
    'Program Schedule': 'অনুষ্ঠানের সময়সূচি',
    'Build the event rundown with ownership, timing and live status.': 'দায়িত্ব, সময় ও চলমান অবস্থা সহ অনুষ্ঠানের পূর্ণ সূচি তৈরি করুন।',
    'Budget & Expenses': 'বাজেট ও ব্যয়',
    'Estimated, approved and actual costs with payment and approval status.': 'আনুমানিক, অনুমোদিত ও প্রকৃত ব্যয় এবং পেমেন্ট ও অনুমোদনের অবস্থা পরিচালনা করুন।',
    'Sponsor Management': 'স্পনসর ব্যবস্থাপনা',
    'Sponsor packages, contracts, benefits, payment and branding delivery.': 'স্পনসর প্যাকেজ, চুক্তি, সুবিধা, পেমেন্ট ও ব্র্যান্ডিং বাস্তবায়ন পরিচালনা করুন।',
    'Marketing & Promotion': 'বিপণন ও প্রচার',
    'Campaigns, coupons, referrals, channels and promotional schedules.': 'ক্যাম্পেইন, কুপন, রেফারেল, মাধ্যম ও প্রচারের সময়সূচি পরিচালনা করুন।',
    'Safety & Incident Management': 'নিরাপত্তা ও ঘটনা ব্যবস্থাপনা',
    'Emergency plans, compliance checklists, capacity and incident reporting.': 'জরুরি পরিকল্পনা, নিয়মপালন যাচাই তালিকা, ধারণক্ষমতা ও ঘটনার প্রতিবেদন পরিচালনা করুন।',
    'Catering & Meal Control': 'ক্যাটারিং ও খাবার নিয়ন্ত্রণ',
    'Menus, meal types, quantities, distribution and food service tracking.': 'মেনু, খাবারের ধরন, পরিমাণ, বিতরণ ও খাবার পরিবেশন পর্যবেক্ষণ করুন।',
    'Transport & Parking': 'পরিবহন ও পার্কিং',
    'Routes, vehicles, drivers, pickup points and digital parking passes.': 'রুট, যানবাহন, চালক, ওঠার স্থান ও ডিজিটাল পার্কিং পাস পরিচালনা করুন।',
    'Certificate Management': 'সনদপত্র ব্যবস্থাপনা',
    'Participation, speaker, volunteer and winner certificate workflow.': 'অংশগ্রহণকারী, বক্তা, স্বেচ্ছাসেবক ও বিজয়ীর সনদপত্র কার্যপ্রবাহ পরিচালনা করুন।',
    'Help Desk & Complaints': 'সহায়তা কেন্দ্র ও অভিযোগ',
    'Track ticket, payment, entry, vendor, safety and technical issues.': 'টিকিট, পেমেন্ট, প্রবেশ, সেবাদাতা, নিরাপত্তা ও কারিগরি সমস্যা অনুসরণ করুন।',
    'Register found items, claimant verification and return status.': 'প্রাপ্ত বস্তু, দাবিদারের যাচাই ও ফেরতের অবস্থা নিবন্ধন করুন।',
    'QR Check-in Monitor': 'কিউআর প্রবেশ পর্যবেক্ষণ',
    'Gate allocation, scan batches, duplicate alerts and occupancy tracking.': 'গেট বরাদ্দ, স্ক্যান ব্যাচ, নকল সতর্কতা ও উপস্থিতি পর্যবেক্ষণ করুন।',
    'Records': 'তথ্যসমূহ', 'Record': 'তথ্য', 'Create Record': 'তথ্য তৈরি করুন', 'Update Record': 'তথ্য হালনাগাদ করুন',
    'record(s) found': 'টি তথ্য পাওয়া গেছে', 'Search title, owner or event': 'শিরোনাম, দায়িত্বপ্রাপ্ত ব্যক্তি বা ইভেন্ট দিয়ে খুঁজুন',
    'Enter title': 'শিরোনাম লিখুন', 'Name or organization': 'ব্যক্তি বা প্রতিষ্ঠানের নাম',
    'Mobile or email': 'মোবাইল বা ইমেইল', 'Event name': 'ইভেন্টের নাম', 'Venue, gate, zone or route': 'ভেন্যু, গেট, জোন বা রুট',
    'Add requirements, facilities, instructions or checklist...': 'প্রয়োজন, সুযোগ-সুবিধা, নির্দেশনা বা যাচাই তালিকা যোগ করুন...',
    'Edit record': 'তথ্য সম্পাদনা করুন', 'Delete record': 'তথ্য মুছুন', 'Delete this record?': 'এই তথ্যটি মুছতে চান?',
    'Under Review': 'পর্যালোচনাধীন', 'Available': 'উপলভ্য', 'Assigned': 'দায়িত্বপ্রাপ্ত', 'On Sale': 'বিক্রয় চলছে',
    'Convention Center': 'কনভেনশন সেন্টার', 'Community Center': 'কমিউনিটি সেন্টার', 'Hotel': 'হোটেল', 'Resort': 'রিসোর্ট', 'Restaurant': 'রেস্তোরাঁ', 'Outdoor': 'খোলা স্থান', 'Auditorium': 'মিলনায়তন',
    'VIP': 'ভিআইপি', 'VVIP': 'ভিভিআইপি', 'Early Bird': 'আগাম টিকিট', 'Student': 'শিক্ষার্থী', 'Group': 'দলীয়', 'Invitation': 'আমন্ত্রণ', 'Staff': 'কর্মী', 'Media': 'গণমাধ্যম',
    'VIP Guest': 'ভিআইপি অতিথি', 'Family': 'পরিবার', 'Corporate': 'কর্পোরেট', 'Speaker': 'বক্তা', 'Sponsor': 'স্পনসর', 'General Guest': 'সাধারণ অতিথি',
    'Event Manager': 'ইভেন্ট ব্যবস্থাপক', 'Gate Team': 'গেট দল', 'Stage Team': 'মঞ্চ দল', 'Volunteer': 'স্বেচ্ছাসেবক', 'Security': 'নিরাপত্তা', 'Protocol': 'প্রটোকল', 'Medical': 'চিকিৎসা',
    'Opening': 'উদ্বোধন', 'Speech': 'বক্তব্য', 'Performance': 'পরিবেশনা', 'Session': 'সেশন', 'Break': 'বিরতি', 'Meal': 'খাবার', 'Closing': 'সমাপনী',
    'Decoration': 'সাজসজ্জা', 'Sound': 'শব্দব্যবস্থা', 'Lighting': 'আলোকসজ্জা', 'Artist': 'শিল্পী', 'Emergency': 'জরুরি',
    'Title Sponsor': 'প্রধান স্পনসর', 'Platinum': 'প্লাটিনাম', 'Gold': 'স্বর্ণ', 'Silver': 'রৌপ্য', 'Media Partner': 'মিডিয়া পার্টনার', 'Technology Partner': 'প্রযুক্তি পার্টনার',
    'Coupon': 'কুপন', 'SMS': 'এসএমএস', 'Social Media': 'সামাজিক যোগাযোগমাধ্যম', 'Referral': 'রেফারেল', 'Flash Sale': 'বিশেষ ছাড়',
    'Fire Safety': 'অগ্নিনিরাপত্তা', 'Crowd Control': 'ভিড় নিয়ন্ত্রণ', 'Emergency Plan': 'জরুরি পরিকল্পনা', 'Incident': 'ঘটনা',
    'Buffet': 'বুফে', 'Meal Box': 'খাবারের প্যাকেট', 'VIP Menu': 'ভিআইপি মেনু', 'Vegetarian': 'নিরামিষ', 'Child Meal': 'শিশু খাবার', 'Refreshment': 'হালকা খাবার',
    'Bus Route': 'বাস রুট', 'Car': 'গাড়ি', 'Microbus': 'মাইক্রোবাস', 'VIP Transport': 'ভিআইপি পরিবহন', 'Parking Zone': 'পার্কিং জোন', 'Shuttle': 'শাটল',
    'Participant': 'অংশগ্রহণকারী', 'Winner': 'বিজয়ী',
    'Ticket Issue': 'টিকিট সমস্যা', 'Payment Issue': 'পেমেন্ট সমস্যা', 'Entry Problem': 'প্রবেশ সমস্যা', 'Vendor Issue': 'সেবাদাতা সমস্যা', 'Technical': 'কারিগরি',
    'Document': 'নথি', 'Mobile': 'মোবাইল', 'Bag': 'ব্যাগ', 'Wallet': 'মানিব্যাগ', 'Jewellery': 'গয়না', 'Clothing': 'পোশাক', 'Other': 'অন্যান্য',
    'Main Gate': 'প্রধান গেট', 'VIP Gate': 'ভিআইপি গেট', 'Staff Gate': 'কর্মী গেট', 'Media Gate': 'মিডিয়া গেট', 'Meal Counter': 'খাবার কাউন্টার', 'Parking Gate': 'পার্কিং গেট',
    'Chief Guest Invitation': 'প্রধান অতিথির আমন্ত্রণ', 'Dhaka Tech Summit': 'ঢাকা প্রযুক্তি সম্মেলন', 'Protocol Team': 'প্রটোকল দল', 'VIP Lounge': 'ভিআইপি লাউঞ্জ',
    'RSVP confirmed; vehicle and protocol support required': 'উপস্থিতি নিশ্চিত; যানবাহন ও প্রটোকল সহায়তা প্রয়োজন',
    'Language': 'ভাষা', 'English': 'ইংরেজি', 'Bangla': 'বাংলা', 'EN': 'EN', 'বাংলা': 'বাংলা'
  };

  private readonly words: Record<string, string> = {
    'Loading': 'লোড হচ্ছে', 'Search': 'খুঁজুন', 'Add': 'যোগ করুন', 'New': 'নতুন', 'Edit': 'সম্পাদনা',
    'Delete': 'মুছুন', 'View': 'দেখুন', 'Save': 'সংরক্ষণ', 'Update': 'হালনাগাদ', 'Cancel': 'বাতিল',
    'Name': 'নাম', 'Email': 'ইমেইল', 'Phone': 'ফোন', 'Status': 'অবস্থা', 'Role': 'ভূমিকা',
    'Date': 'তারিখ', 'Time': 'সময়', 'Amount': 'পরিমাণ', 'Total': 'মোট', 'Type': 'ধরন',
    'Event': 'ইভেন্ট', 'User': 'ব্যবহারকারী', 'Booking': 'বুকিং', 'Payment': 'পেমেন্ট',
    'Vendor': 'সেবাদাতা', 'Review': 'পর্যালোচনা', 'Active': 'সক্রিয়', 'Pending': 'অপেক্ষমাণ',
    'Success': 'সফল', 'Failed': 'ব্যর্থ', 'Actions': 'কার্যক্রম', 'Action': 'কার্যক্রম',
    'Location': 'স্থান', 'Category': 'ধরন', 'Capacity': 'ধারণক্ষমতা', 'Details': 'বিস্তারিত'
  };

  constructor(private language: LanguageService, private zone: NgZone) {}

  init(): void {
    if (this.subscription) return;
    this.subscription = this.language.language$.subscribe(() => {
      setTimeout(() => this.translateDocument(), 0);
    });
    this.zone.runOutsideAngular(() => {
      this.observer = new MutationObserver(() => {
        if (this.language.isBangla) this.translateDocument();
      });
      this.observer.observe(document.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['placeholder', 'title', 'aria-label'] });
    });
  }

  private translateDocument(): void {
    document.documentElement.lang = this.language.isBangla ? 'bn' : 'en';
    this.walk(document.body);
  }

  private walk(root: Node): void {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let node: Node | null;
    while ((node = walker.nextNode())) {
      const text = node as Text;
      const parent = text.parentElement;
      if (!parent || ['SCRIPT', 'STYLE', 'CODE', 'PRE'].includes(parent.tagName)) continue;
      this.translateTextNode(text);
    }
    document.querySelectorAll('[placeholder],[title],[aria-label]').forEach(el => this.translateAttributes(el));
  }

  private translateTextNode(node: Text): void {
    const current = node.nodeValue || '';
    const lastApplied = this.nodeApplied.get(node);
    if (!this.nodeOriginal.has(node) || (lastApplied !== undefined && current !== lastApplied)) {
      this.nodeOriginal.set(node, current);
    }
    const original = this.nodeOriginal.get(node) || current;
    const expected = this.language.isBangla ? this.translateString(original) : original;
    this.nodeApplied.set(node, expected);
    if (current !== expected) node.nodeValue = expected;
  }

  private translateAttributes(el: Element): void {
    let originals = this.attrOriginal.get(el);
    let applied = this.attrApplied.get(el);
    if (!originals) { originals = new Map<string, string>(); this.attrOriginal.set(el, originals); }
    if (!applied) { applied = new Map<string, string>(); this.attrApplied.set(el, applied); }
    ['placeholder', 'title', 'aria-label'].forEach(attr => {
      if (!el.hasAttribute(attr)) return;
      const current = el.getAttribute(attr) || '';
      const lastApplied = applied!.get(attr);
      if (!originals!.has(attr) || (lastApplied !== undefined && current !== lastApplied)) originals!.set(attr, current);
      const original = originals!.get(attr) || current;
      const value = this.language.isBangla ? this.translateString(original) : original;
      applied!.set(attr, value);
      if (current !== value) el.setAttribute(attr, value);
    });
  }

  private translateString(input: string): string {
    if (!input || !/[A-Za-z]/.test(input)) return input;
    const leading = input.match(/^\s*/)?.[0] || '';
    const trailing = input.match(/\s*$/)?.[0] || '';
    const core = input.trim();
    if (!core) return input;
    if (this.dictionary[core]) return leading + this.dictionary[core] + trailing;

    let output = core;
    const phrases = Object.keys(this.dictionary).sort((a, b) => b.length - a.length);
    for (const phrase of phrases) {
      if (phrase.length < 4 || !output.includes(phrase)) continue;
      output = output.split(phrase).join(this.dictionary[phrase]);
    }
    for (const [word, bn] of Object.entries(this.words)) {
      output = output.replace(new RegExp(`\\b${this.escapeRegExp(word)}\\b`, 'g'), bn);
    }
    return leading + output + trailing;
  }

  private escapeRegExp(value: string): string { return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
}
