@extends('layouts.auth')

@section('title', 'دخول الإدارة')
@section('portal_badge', 'بوابة الإدارة')
@section('heading', 'تسجيل دخول المشرفين')
@section('subheading', 'ادخل إلى حسابك الإداري لإدارة الشحنات والمناديب والتجار')
@section('form_action', route('admin.login.submit'))
