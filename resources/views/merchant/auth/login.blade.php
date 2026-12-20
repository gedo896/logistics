@extends('layouts.auth')

@section('title', 'دخول التجار')
@section('portal_badge', 'بوابة التاجر')
@section('heading', 'تسجيل دخول التجار')
@section('subheading', 'ادخل إلى حساب متجرك لإضافة الشحنات ومتابعة التحصيلات')
@section('form_action', route('merchant.login.submit'))
