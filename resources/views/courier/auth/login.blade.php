@extends('layouts.auth')

@section('title', 'دخول المناديب')
@section('portal_badge', 'بوابة المندوب')
@section('heading', 'تسجيل دخول المناديب')
@section('subheading', 'ادخل إلى حسابك لعرض مهام التوصيل والبيك اب وتحصيلات اليوم')
@section('form_action', route('courier.login.submit'))
